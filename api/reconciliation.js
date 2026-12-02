import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { supabase } from './supabaseClient.js';
import { getCryptoConfig, readEnv } from './paymentConfig.js';
import { nowpaymentsGetPayment } from './paymentProviders.js';

// ============================================================
// RÉCONCILIATION QUOTIDIENNE DES DONS — NOWPayments uniquement
// ============================================================
// Chaque nuit, les dons en ligne encore "pending"/"processing" sont
// confrontés à l'API NOWPayments. Toute divergence est corrigée
// automatiquement et journalisée dans donation_events, puis un rapport
// est envoyé aux administrateurs.
// ============================================================

const CRYPTO_PAID_STATUSES = new Set(['finished', 'confirmed']);
const CRYPTO_FAILED_STATUSES = new Set(['failed', 'expired', 'refunded']);
const CRYPTO_PENDING_STATUSES = new Set(['waiting', 'confirming', 'sending', 'partially_paid']);

const RECONCILIATION_CRON = process.env.RECONCILIATION_CRON || '0 3 * * *';
const RECONCILIATION_TIMEZONE = process.env.RECONCILIATION_TZ || 'Africa/Abidjan';
const PENDING_MIN_AGE_HOURS = 1;
const MAX_DONATIONS_PER_RUN = 500;

let scheduledTask = null;

function describeError(err) {
  if (err instanceof Error && err.message) return err.message;
  return 'Erreur inconnue';
}

function toPositiveNumber(value) {
  const parsed = typeof value === 'number'
    ? value
    : Number.parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function donationReference(donation) {
  return donation.receipt_number || donation.provider_ref || donation.gateway_payment_id || donation.id;
}

function amountMatches(expected, received) {
  return Number.isFinite(received) && Math.abs(received - expected) <= 0.01;
}

async function recordEvent({ donationId, eventType, provider, eventId, payload }) {
  try {
    const { error } = await supabase.from('donation_events').insert({
      donation_id: donationId,
      event_type: eventType,
      provider,
      event_id: eventId ? String(eventId) : null,
      payload: payload ?? null,
    });
    if (error && error.code !== '23505') {
      console.error('[Reconciliation] donation_events insert failed:', error.message);
    }
  } catch (err) {
    console.error('[Reconciliation] donation_events insert failed:', describeError(err));
  }
}

async function updateDonationStatus(donation, status, provider, details) {
  const patch = { status };
  if (status === 'completed') patch.confirmed_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('donations')
    .update(patch)
    .eq('id', donation.id)
    .in('status', ['pending', 'processing'])
    .select('id');

  if (error) throw error;

  // Un webhook a pu clôturer le don entre-temps : ne pas journaliser une
  // correction qui n'a pas réellement eu lieu.
  if (!data || data.length === 0) return false;

  await recordEvent({
    donationId: donation.id,
    eventType: `reconciliation.${status}`,
    provider,
    eventId: `reconciliation:${donation.id}:${status}`,
    payload: details,
  });

  return true;
}

// ------------------------------------------------------------
// NOWPayments — cryptomonnaies (seul prestataire)
// ------------------------------------------------------------

async function checkCryptoDonation(donation) {
  if (!getCryptoConfig().available) {
    return { status: 'skipped', reason: 'NOWPayments non configuré' };
  }
  if (!donation.provider_ref) {
    return { status: 'skipped', reason: 'provider_ref absent' };
  }

  const payment = await nowpaymentsGetPayment(donation.provider_ref);
  if (!payment) {
    return { status: 'skipped', reason: 'paiement inconnu de NOWPayments' };
  }

  const gatewayStatus = String(payment.payment_status ?? '').toLowerCase();
  const expectedAmount = toPositiveNumber(donation.amount_fiat ?? donation.amount);
  const receivedAmount = toPositiveNumber(payment.price_amount);

  // Mapping des statuts NOWPayments vers statut interne + alerte admin
  // Ordre de priorité explicite pour éviter les régressions
  const statusPriority = {
    finished: 10,
    confirmed: 9,
    sending: 8,
    confirming: 7,
    partially_paid: 6,
    waiting: 5,
    failed: 4,
    expired: 3,
    refunded: 2,
  };

  const currentPriority = statusPriority[donation.status] ?? 0;
  const newPriority = statusPriority[payment.payment_status ?? ''] ?? 0;

  // Ne jamais faire reculer le statut
  if (newPriority > 0 && newPriority < (statusPriority[donation.status] ?? 0)) {
    return { status: 'skipped', reason: 'régression de statut ignorée' };
  }

  if (['finished', 'confirmed'].includes(gatewayStatus)) {
    if (!amountMatches(expectedAmount, receivedAmount)) {
      return {
        status: 'skipped',
        reason: `montant divergent (attendu ${expectedAmount}, reçu ${receivedAmount || 'inconnu'})`,
      };
    }
    return {
      status: 'completed',
      provider: 'nowpayments',
      details: {
        gateway_status: gatewayStatus,
        pay_amount: payment.pay_amount ?? null,
        pay_currency: payment.pay_currency ?? null,
        actually_paid: payment.actually_paid ?? null,
      },
    };
  }

  if (['failed', 'expired', 'refunded'].includes(gatewayStatus)) {
    const mapped = gatewayStatus === 'expired'
      ? 'cancelled'
      : gatewayStatus === 'refunded' ? 'refunded' : 'failed';
    return { status: mapped, provider: 'nowpayments', details: { gateway_status: gatewayStatus } };
  }

  if (gatewayStatus === 'partially_paid') {
    // Alerte admin pour paiement partiel
    console.warn('[Reconciliation] PAIEMENT PARTIEL - Alerte admin', {
      donationId: donation.id,
      expected: payment.pay_amount,
      received: payment.actually_paid,
    });
    return {
      status: 'processing',
      provider: 'nowpayments',
      details: { gateway_status: gatewayStatus, partial: true },
    };
  }

  if (['waiting', 'confirming', 'sending'].includes(gatewayStatus)) {
    return { status: 'processing', provider: 'nowpayments', details: { gateway_status: gatewayStatus } };
  }

  return { status: 'pending', provider: 'nowpayments', details: { gateway_status: gatewayStatus || null } };
}

async function checkDonation(donation) {
  // Seul nowpayments est maintenant supporté
  if (donation.payment_method === 'nowpayments') {
    return checkCryptoDonation(donation);
  }
  // Anciennes méthodes (paypal, bank_transfer, stripe, crypto ancien) : ignorées en réconciliation
  return { status: 'skipped', reason: `méthode obsolète: ${donation.payment_method}` };
}

// ------------------------------------------------------------
// Rapport
// ------------------------------------------------------------

function createMailTransport() {
  const host = readEnv('EMAIL_HOST');
  const user = readEnv('EMAIL_USER');
  const pass = readEnv('EMAIL_PASS');
  const port = Number.parseInt(readEnv('EMAIL_PORT') || '587', 10);

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function formatLine(donation, extra) {
  const amount = donation.amount_fiat ?? donation.amount ?? 0;
  const currency = donation.fiat_currency || donation.currency || '';
  return `- ${donationReference(donation)} | ${amount} ${currency} | ${donation.payment_method}${extra ? ` | ${extra}` : ''}`;
}

function buildReportBody(report) {
  const lines = [
    `Réconciliation des dons — ${report.startedAt.toISOString()}`,
    '',
    `Dons vérifiés : ${report.checked}`,
    `Corrigés automatiquement : ${report.corrected.length}`,
    `Marqués en échec : ${report.failed.length}`,
    `Toujours en attente : ${report.pending.length}`,
    `Ignorés : ${report.skipped.length}`,
    `Erreurs : ${report.errors.length}`,
  ];

  if (report.corrected.length > 0) {
    lines.push('', 'CORRIGÉS :', ...report.corrected.map((entry) => formatLine(entry.donation, entry.detail)));
  }
  if (report.failed.length > 0) {
    lines.push('', 'ÉCHECS :', ...report.failed.map((entry) => formatLine(entry.donation, entry.detail)));
  }
  if (report.pending.length > 0) {
    lines.push('', 'EN ATTENTE :', ...report.pending.map((entry) => formatLine(entry.donation, entry.detail)));
  }
  if (report.skipped.length > 0) {
    lines.push('', 'IGNORÉS :', ...report.skipped.map((entry) => formatLine(entry.donation, entry.reason)));
  }
  if (report.errors.length > 0) {
    lines.push('', 'ERREURS :', ...report.errors.map((entry) => `- ${entry.reference} : ${entry.message}`));
  }

  return lines.join('\n');
}

async function sendReport(report) {
  const recipient = readEnv('ADMIN_EMAIL');
  const transport = createMailTransport();

  const body = buildReportBody(report);

  if (!transport || !recipient) {
    console.warn('[Reconciliation] Email non configuré — rapport console uniquement.');
    console.log(body);
    return;
  }

  const hasIssues = report.errors.length > 0 || report.failed.length > 0;
  const subject = hasIssues
    ? `[Dons] Réconciliation ${report.startedAt.toISOString().slice(0, 10)} — anomalies détectées`
    : `[Dons] Réconciliation ${report.startedAt.toISOString().slice(0, 10)} — OK`;

  await transport.sendMail({
    from: readEnv('EMAIL_FROM') || readEnv('EMAIL_USER'),
    to: recipient,
    subject,
    text: body,
  });
}

/**
 * Exécute une passe de réconciliation complète.
 * Retourne le rapport (utilisable en test ou en CLI).
 */
export async function runReconciliation({ now = new Date() } = {}) {
  const startedAt = now;
  const cutoff = new Date(startedAt.getTime() - 1 * 60 * 60 * 1000); // PENDING_MIN_AGE_HOURS = 1

  console.log('[Reconciliation] Démarrage —', startedAt.toISOString());

  // Ne réconcilier que les dons nowpayments/crypto
  const { data: pendingDonations, error } = await supabase
    .from('donations')
    .select('id, receipt_number, provider_ref, gateway_payment_id, payment_method, amount, amount_fiat, fiat_currency, currency, status, created_at, expires_at')
    .in('status', ['pending', 'processing'])
    .in('payment_method', ['nowpayments', 'crypto'])
    .lte('created_at', new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: true })
    .limit(500);

  if (error) throw error;

  const report = {
    startedAt,
    checked: (pendingDonations ?? []).length,
    corrected: [],
    failed: [],
    pending: [],
    skipped: [],
    errors: [],
  };

  for (const donation of pendingDonations ?? []) {
    try {
      const result = await checkDonation(donation);

      if (result.status === 'completed'
        || result.status === 'failed'
        || result.status === 'cancelled'
        || result.status === 'refunded') {
        const updated = await updateDonationStatus(donation, result.status, result.provider, result.details ?? {});
        if (!updated) {
          report.skipped.push({ donation, reason: 'statut déjà modifié (webhook)' });
          continue;
        }
        (result.status === 'completed' ? report.corrected : report.failed).push({
          donation,
          detail: result.details?.gateway_status || result.status,
        });
        console.log(`[Reconciliation] ${donationReference(donation)} → ${result.status}`);
      } else if (result.status === 'pending') {
        report.pending.push({ donation, detail: result.details?.gateway_status || 'pending' });
      } else {
        report.skipped.push({ donation, reason: result.reason || 'ignoré' });
      }
    } catch (err) {
      report.errors.push({ reference: donationReference(donation), message: describeError(err) });
      console.error(`[Reconciliation] Erreur sur ${donationReference(donation)}:`, describeError(err));
    }
  }

  await recordEvent({
    donationId: null,
    eventType: 'reconciliation.run',
    provider: 'system',
    eventId: startedAt.toISOString(),
    payload: {
      checked: report.checked,
      corrected: report.corrected.length,
      failed: report.failed.length,
      pending: report.pending.length,
      skipped: report.skipped.length,
      errors: report.errors.length,
    },
  }).catch(() => {});

  try {
    await sendReport(report);
  } catch (err) {
    console.error('[Reconciliation] Envoi du rapport impossible:', describeError(err));
  }

  console.log(
    `[Reconciliation] Terminé — vérifiés: ${report.checked}, corrigés: ${report.corrected.length},`
    + ` échecs: ${report.failed.length}, erreurs: ${report.errors.length}`,
  );

  return report;
}

/**
 * Planifie la réconciliation quotidienne (03:00 par défaut, heure locale).
 * Idempotent : un seul planificateur est créé par processus.
 */
export function initReconciliation() {
  if (scheduledTask) return scheduledTask;

  if (!cron.validate(RECONCILIATION_CRON)) {
    console.error(`[Reconciliation] Expression cron invalide: "${RECONCILIATION_CRON}" — planification ignorée.`);
    return null;
  }

  scheduledTask = cron.schedule(
    RECONCILIATION_CRON,
    () => {
      runReconciliation().catch((err) => {
        console.error('[Reconciliation] Échec de la passe quotidienne:', describeError(err));
      });
    },
    { timezone: RECONCILIATION_TIMEZONE },
  );

  console.log(`[Reconciliation] Planifiée "${RECONCILIATION_CRON}" (${RECONCILIATION_TIMEZONE})`);
  return scheduledTask;
}