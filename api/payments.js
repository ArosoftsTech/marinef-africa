import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { supabase } from './supabaseClient.js';
import {
  CONTRIBUTION_TYPES,
  DEFAULT_CURRENCY,
  DONATION_EXPIRY_HOURS,
  MAX_DONATION_AMOUNT,
  MIN_DONATION_AMOUNT,
  buildExpiryDate,
  buildReference,
  cleanText,
  getCryptoConfig,
  getFrontendUrl,
  getPaymentMethods,
  isTestDonation,
  isValidEmail,
  normalizeContributionType,
  normalizeEmail,
  readEnv,
  requireEnv,
  roundMoney,
  toPositiveNumber,
} from './paymentConfig.js';
import {
  nowpaymentsCreatePayment,
  nowpaymentsVerifySignature,
} from './paymentProviders.js';

// ============================================================
// PAIEMENTS — NOWPayments (cryptomonnaies) uniquement
// ============================================================
// Règles invariantes :
//  - aucun statut « payé » n'est accepté depuis le navigateur ;
//  - NOWPayments exige une signature HMAC SHA-512 ;
//  - un événement fournisseur n'est traité qu'une seule fois (idempotence) ;
//  - Mobile Money retiré : 410 Gone ; PayPal/virement retirés.
// ============================================================

const DONATION_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isLoopbackRequest = (req) => req.ip === '127.0.0.1'
  || req.ip === '::1'
  || req.ip === '::ffff:127.0.0.1';

const paymentInitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skip: isLoopbackRequest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives de paiement. Veuillez réessayer dans 15 minutes.' },
});

const webhookLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  skip: isLoopbackRequest,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'RATE_LIMITED',
});

const donationStatusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  skip: isLoopbackRequest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de consultations. Veuillez réessayer dans quelques minutes.' },
});

const publicInfoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  skip: isLoopbackRequest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
});

function httpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function describeError(err) {
  if (err instanceof Error && err.message) return err.message;
  return 'Erreur inconnue';
}

function respondError(res, err, publicMessage) {
  console.error(`[Payments] ${publicMessage}:`, describeError(err));
  const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  return res.status(status).json({ error: publicMessage });
}

async function upsertDonor({ email, fullName, phone, organization, country }) {
  const payload = { email, updated_at: new Date().toISOString() };
  if (fullName) payload.full_name = fullName;
  if (phone) payload.phone = phone;
  if (organization) payload.organization = organization;
  if (country) payload.country = country;

  const { data, error } = await supabase
    .from('donors')
    .upsert(payload, { onConflict: 'email' })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

/**
 * Journalise un événement. Un doublon (provider, event_id) est considéré
 * comme déjà traité : c'est la base de l'idempotence des webhooks.
 */
async function recordDonationEvent({ donationId, eventType, provider, eventId, payload }) {
  try {
    const { error } = await supabase.from('donation_events').insert({
      donation_id: donationId,
      event_type: eventType,
      provider,
      event_id: eventId ? String(eventId) : null,
      payload: payload ?? null,
    });
    if (error) {
      if (error.code === '23505') return false;
      console.error('[Payments] donation_events insert failed:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Payments] donation_events insert failed:', describeError(err));
    return false;
  }
}

async function hasDonationEvent(provider, eventId) {
  if (!provider || !eventId) return false;
  const { data, error } = await supabase
    .from('donation_events')
    .select('id')
    .eq('provider', provider)
    .eq('event_id', String(eventId))
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

async function findDonationById(donationId) {
  if (!DONATION_UUID_PATTERN.test(String(donationId ?? ''))) return null;
  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .eq('id', donationId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function findDonationByReference(reference) {
  const cleaned = String(reference ?? '').trim();
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(cleaned)) return null;

  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .or(`provider_ref.eq.${cleaned},gateway_payment_id.eq.${cleaned},receipt_number.eq.${cleaned}`)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

function donationStatusPayload(donation) {
  return {
    id: donation.id,
    status: donation.status,
    amount: Number(donation.amount_fiat ?? donation.amount ?? 0),
    currency: donation.fiat_currency || donation.currency || DEFAULT_CURRENCY,
    payment_method: donation.payment_method,
    contribution_type: donation.contribution_type || 'don',
    is_test: Boolean(donation.is_test),
    receipt_number: donation.receipt_number,
    provider_ref: donation.provider_ref || null,
    project: donation.project || null,
    frequency: donation.frequency || 'once',
    crypto_address: donation.crypto_address || null,
    amount_crypto: donation.amount_crypto != null ? Number(donation.amount_crypto) : null,
    crypto_currency: donation.crypto_currency || null,
    crypto_network: donation.crypto_network || null,
    payment_url: donation.provider_ref
      ? `https://nowpayments.io/payment/?iid=${encodeURIComponent(donation.provider_ref)}`
      : null,
    confirmed_at: donation.confirmed_at || null,
    expires_at: donation.expires_at || null,
    created_at: donation.created_at || null,
  };
}

async function markDonationStatus(donationId, status, {
  expectedStatuses = null,
  confirmedAt = null,
  extra = {},
} = {}) {
  const patch = { status, ...extra };
  if (status === 'completed') {
    patch.confirmed_at = confirmedAt || new Date().toISOString();
  }

  let query = supabase
    .from('donations')
    .update(patch)
    .eq('id', donationId);

  if (Array.isArray(expectedStatuses) && expectedStatuses.length > 0) {
    query = query.in('status', expectedStatuses);
  }

  const { data, error } = await query.select('*').maybeSingle();
  if (error) throw error;
  return data;
}

async function resolveProject(projectId) {
  const cleaned = cleanText(projectId, 120);
  if (!cleaned || cleaned === 'all' || cleaned === 'general') {
    return { id: null, label: null };
  }

  const { data, error } = await supabase
    .from('projects')
    .select('id, title, name')
    .eq('id', cleaned)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw httpError('Projet inconnu.', 400);
  return { id: data.id, label: data.title || data.name || data.id };
}

function validateDonationRequest(body, { method, currency }) {
  const email = normalizeEmail(body?.donor_email ?? body?.email);
  const donorName = cleanText(body?.donor_name, 120);
  const organization = cleanText(body?.organization, 160);
  const country = cleanText(body?.country, 3).toUpperCase();
  const message = cleanText(body?.message, 500);
  const isAnonymous = body?.is_anonymous === true;
  const contributionType = normalizeContributionType(body?.contribution_type);
  const amount = roundMoney(toPositiveNumber(body?.amount));

  if (!isValidEmail(email)) throw httpError('Adresse e-mail invalide.', 400);
  if (amount < MIN_DONATION_AMOUNT) throw httpError('Le montant minimum est de 1.', 400);
  if (amount > MAX_DONATION_AMOUNT) {
    throw httpError('Montant trop élevé. Contactez-nous pour un don de ce montant.', 400);
  }
  if (!CONTRIBUTION_TYPES.has(contributionType)) {
    throw httpError('Type de contribution invalide.', 400);
  }
  if (contributionType === 'investissement') {
    throw httpError(
      'Les investissements ne sont pas collectés en ligne. Contactez la fondation pour un examen préalable.',
      400,
    );
  }
  if (body?.terms_accepted !== true) {
    throw httpError('Vous devez accepter les conditions du don.', 400);
  }

  return {
    email,
    donorName,
    organization,
    country,
    message,
    isAnonymous,
    contributionType,
    amount,
    currency,
  };
}

async function createDonation({
  email,
  donorName,
  organization,
  country,
  message,
  isAnonymous,
  contributionType,
  amount,
  currency,
  projectId,
  paymentMethod,
  status = 'pending',
  providerRef = null,
  receiptNumber,
  expiresAt,
  phone = '',
}) {
  const donorId = await upsertDonor({
    email,
    fullName: isAnonymous ? '' : donorName,
    phone,
    organization,
    country,
  });

  const reference = receiptNumber || buildReference(paymentMethod.toUpperCase());

  const { data, error } = await supabase
    .from('donations')
    .insert({
      donor_id: donorId,
      donor_name: isAnonymous ? null : (donorName || null),
      email,
      amount,
      currency,
      amount_fiat: amount,
      fiat_currency: currency,
      project: projectId,
      frequency: 'once',
      payment_method: paymentMethod,
      status,
      receipt_number: reference,
      gateway_payment_id: providerRef || reference,
      provider_ref: providerRef,
      is_test: isTestDonation(paymentMethod),
      contribution_type: contributionType,
      is_anonymous: isAnonymous,
      message: message || null,
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function markInitiationFailed(donation, provider, details) {
  if (!donation?.id) return;
  await markDonationStatus(donation.id, 'failed', { expectedStatuses: ['pending', 'processing'] });
  await recordDonationEvent({
    donationId: donation.id,
    eventType: 'payment.init_failed',
    provider,
    eventId: `${provider}:init:${donation.id}`,
    payload: details,
  });
}

function ensureWebhookSecret(provider) {
  if (provider === 'nowpayments' && !getCryptoConfig().ipnSecret) {
    throw httpError('Webhook NOWPayments non configuré.', 503);
  }
}

// ------------------------------------------------------------
// Routes publiques d'information
// ------------------------------------------------------------

export function registerPaymentRoutes(app) {
  app.get('/api/payments/methods', publicInfoLimiter, (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(getPaymentMethods());
  });

  app.get('/api/payments/stats', publicInfoLimiter, async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('public_donation_stats')
        .select('currency, donation_count, total_amount, last_confirmed_at')
        .order('currency');

      if (error) {
        if (error.code === '42P01' || error.code === 'PGRST205' || /does not exist/i.test(error.message)) {
          res.set('Cache-Control', 'no-store');
          return res.json({ available: false, currencies: [] });
        }
        throw error;
      }

      res.set('Cache-Control', 'public, max-age=60, s-maxage=300');
      return res.json({
        available: true,
        currencies: (data || []).map((row) => ({
          currency: row.currency,
          donation_count: Number(row.donation_count) || 0,
          total_amount: Number(row.total_amount) || 0,
          last_confirmed_at: row.last_confirmed_at || null,
        })),
      });
    } catch (err) {
      return respondError(res, err, 'Statistiques indisponibles.');
    }
  });

  // ------------------------------------------------------------
  // Cryptomonnaies — NOWPayments (seul moyen de paiement)
  // ------------------------------------------------------------
  app.post('/api/payments/crypto/init', paymentInitLimiter, async (req, res) => {
    let donation = null;
    try {
      if (!getCryptoConfig().available) {
        throw httpError('Le paiement en cryptomonnaies n\'est pas configuré.', 503);
      }

      const input = validateDonationRequest(req.body, {
        method: 'crypto',
        currency: DEFAULT_CURRENCY,
      });
      const project = await resolveProject(req.body?.project);

      const requestedCurrency = cleanText(req.body?.pay_currency, 20).toLowerCase() || 'usdt';
      const network = cleanText(req.body?.network, 20).toLowerCase();
      if (!/^[a-z0-9]{2,20}$/.test(requestedCurrency)) {
        throw httpError('Devise crypto invalide.', 400);
      }
      if (network && !/^[a-z0-9]{2,20}$/.test(network)) {
        throw httpError('Réseau crypto invalide.', 400);
      }

      const payCurrency = network && ['usdt', 'usdc'].includes(requestedCurrency)
        ? `${requestedCurrency}${network}`
        : requestedCurrency;

      donation = await createDonation({
        ...input,
        currency: DEFAULT_CURRENCY,
        projectId: project.id,
        paymentMethod: 'nowpayments',
        status: 'pending',
        expiresAt: buildExpiryDate(DONATION_EXPIRY_HOURS),
      });

      const payment = await nowpaymentsCreatePayment({
        amount: donation.amount,
        payCurrency,
        reference: donation.receipt_number,
        description: `Don Marine Foundation Africa — ${donation.receipt_number}`,
        callbackUrl: `${readEnv('APP_URL').replace(/\/+$/, '')}/api/payments/crypto/notify`,
      });

      const updated = await markDonationStatus(donation.id, 'pending', {
        expectedStatuses: ['pending'],
        extra: {
          provider_ref: String(payment.payment_id),
          gateway_payment_id: String(payment.payment_id),
          amount_crypto: toPositiveNumber(payment.pay_amount) || null,
          crypto_currency: payment.pay_currency || payCurrency,
          crypto_network: network || null,
          crypto_address: payment.pay_address || null,
        },
      });

      await recordDonationEvent({
        donationId: donation.id,
        eventType: 'payment_created',
        provider: 'nowpayments',
        eventId: `nowpayments:${payment.payment_id}`,
        payload: {
          price_amount: donation.amount,
          price_currency: DEFAULT_CURRENCY,
          pay_currency: payment.pay_currency || payCurrency,
          pay_amount: payment.pay_amount ?? null,
        },
      });

      return res.status(200).json({
        donation_id: donation.id,
        reference: donation.receipt_number,
        status: updated?.status || 'pending',
        payment_id: String(payment.payment_id),
        pay_address: payment.pay_address || null,
        pay_amount: payment.pay_amount ?? null,
        pay_currency: payment.pay_currency || payCurrency,
        price_amount: donation.amount,
        price_currency: DEFAULT_CURRENCY,
        expires_at: donation.expires_at,
        payment_url: `https://nowpayments.io/payment/?iid=${encodeURIComponent(payment.payment_id)}`,
      });
    } catch (err) {
      await markInitiationFailed(donation, 'nowpayments', { message: describeError(err) });
      return respondError(res, err, 'Impossible de préparer le paiement en cryptomonnaies.');
    }
  });

  app.post('/api/payments/crypto/notify', webhookLimiter, async (req, res) => {
    try {
      ensureWebhookSecret('nowpayments');
      const signature = req.headers['x-nowpayments-sig'];
      const isValid = nowpaymentsVerifySignature(
        req.body,
        signature,
        getCryptoConfig().ipnSecret,
      );
      if (!isValid) {
        console.warn('[NOWPayments Notify] Signature invalide');
        return res.status(401).send('Invalid signature');
      }

      const payload = req.body || {};
      const paymentId = payload.payment_id != null ? String(payload.payment_id) : '';
      const reference = String(payload.order_id ?? '').trim();
      const donation = await findDonationByReference(paymentId)
        || await findDonationByReference(reference);

      if (!donation) {
        console.warn('[NOWPayments Notify] Donation introuvable:', { paymentId, reference });
        return res.status(200).send('OK');
      }

      const paymentStatus = String(payload.payment_status ?? '').toLowerCase();
      const eventId = `nowpayments:${paymentId || reference}:${paymentStatus}`;
      if (await hasDonationEvent('nowpayments', eventId)) {
        return res.status(200).send('OK');
      }

      if (donation.provider_ref && paymentId && donation.provider_ref !== paymentId) {
        await recordDonationEvent({
          donationId: donation.id,
          eventType: 'payment.payment_id_mismatch',
          provider: 'nowpayments',
          eventId,
          payload: { expected: donation.provider_ref, received: paymentId },
        });
        return res.status(200).send('OK');
      }

      // Mapping des statuts NOWPayments → événement normalisé + statut interne
      // Ordre de priorité explicite pour éviter les régressions de statut
      const statusPriority = {
        finished: 10,    // Priorité la plus haute - valide le don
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
      const newPriority = statusPriority[paymentStatus] ?? 0;

      // Ne jamais faire reculer le statut (priorité décroissante = régression)
      if (newPriority > 0 && newPriority < currentPriority) {
        console.warn('[NOWPayments Notify] Tentative de régression de statut ignorée', {
          donationId: donation.id,
          currentStatus: donation.status,
          newStatus: paymentStatus,
          currentPriority,
          newPriority,
        });
        // On journalise mais on ne change pas le statut
        await recordDonationEvent({
          donationId: donation.id,
          eventType: 'payment.status_regression_ignored',
          provider: 'nowpayments',
          eventId: `${eventId}:ignored`,
          payload: { current_status: donation.status, attempted_status: paymentStatus },
        });
        return res.status(200).send('OK');
      }

      // Mapping des statuts NOWPayments → événement normalisé + statut interne
      let newStatus = donation.status;
      let normalizedEventType = 'payment.status_received';
      let shouldAlertAdmin = false;
      let adminAlertPayload = {};

      switch (paymentStatus) {
        case 'waiting':
          newStatus = 'pending';
          normalizedEventType = 'payment_created';
          break;
        case 'confirming':
          newStatus = 'processing';
          normalizedEventType = 'payment_confirming';
          break;
        case 'confirmed':
          newStatus = 'processing';
          normalizedEventType = 'payment_confirmed';
          break;
        case 'sending':
          newStatus = 'processing';
          normalizedEventType = 'payment_sending';
          break;
        case 'partially_paid':
          newStatus = 'processing';
          normalizedEventType = 'payment_partially_paid';
          shouldAlertAdmin = true;
          adminAlertPayload = {
            pay_amount: payload.pay_amount,
            actually_paid: payload.actually_paid,
            pay_currency: payload.pay_currency,
          };
          break;
        case 'finished':
          // Vérification du montant avant de valider
          const expectedAmount = Number(donation.amount_fiat ?? donation.amount);
          const receivedAmount = Number(payload.price_amount);
          const amountMatches = Number.isFinite(receivedAmount)
            && Math.abs(receivedAmount - expectedAmount) <= 0.01;

          if (!amountMatches) {
            await recordDonationEvent({
              donationId: donation.id,
              eventType: 'payment.amount_mismatch',
              provider: 'nowpayments',
              eventId: `${eventId}:mismatch`,
              payload: { expected: expectedAmount, received: receivedAmount },
            });
            // Alerte admin pour écart de montant
            console.warn('[NOWPayments Notify] Écart de montant détecté', {
              donationId: donation.id,
              expected: expectedAmount,
              received: receivedAmount,
            });
            return res.status(200).send('OK');
          }

          const actuallyPaid = toPositiveNumber(payload.actually_paid);
          const payAmount = toPositiveNumber(payload.pay_amount);
          if (payAmount > 0 && actuallyPaid > 0 && actuallyPaid + 1e-8 < payAmount) {
            // Paiement partiel détecté au statut finished
            await markDonationStatus(donation.id, 'processing', {
              expectedStatuses: ['pending', 'processing'],
              extra: { amount_crypto: actuallyPaid },
            });
            await recordDonationEvent({
              donationId: donation.id,
              eventType: 'payment_partially_paid',
              provider: 'nowpayments',
              eventId: `${eventId}:partial`,
              payload: { pay_amount: payload.pay_amount, actually_paid: actuallyPaid },
            });
            console.warn('[NOWPayments Notify] PAIEMENT PARTIEL au statut finished - Alerte admin', {
              donationId: donation.id,
              expected: payAmount,
              received: actuallyPaid,
            });
            return res.status(200).send('OK');
          }

          newStatus = 'succeeded';
          normalizedEventType = 'payment_finished';
          break;
        case 'failed':
          newStatus = 'failed';
          normalizedEventType = 'payment_failed';
          break;
        case 'expired':
          newStatus = 'expired';
          normalizedEventType = 'payment_expired';
          break;
        case 'refunded':
          newStatus = 'refunded';
          normalizedEventType = 'payment_refunded';
          break;
        default:
          // Statut inconnu : on journalise, on ne change rien, on alerte l'admin
          console.warn('[NOWPayments Notify] Statut inconnu reçu', {
            donationId: donation.id,
            paymentStatus,
            payload: payload,
          });
          await recordDonationEvent({
            donationId: donation.id,
            eventType: 'payment.unknown_status',
            provider: 'nowpayments',
            eventId: `${eventId}:unknown`,
            payload: { payment_status: paymentStatus, raw_payload: payload },
          });
          console.warn('[NOWPayments Notify] Statut inconnu - alerte admin', {
            donationId: donation.id,
            paymentStatus,
          });
          return res.status(200).send('OK');
      }

      // Mise à jour du statut si changé (avec priorité pour éviter régression)
      if (newStatus !== donation.status) {
        await markDonationStatus(donation.id, newStatus, {
          expectedStatuses: ['pending', 'processing'],
          extra: {
            ...(normalizedEventType === 'payment_finished' && { confirmed_at: new Date().toISOString() }),
            amount_crypto: normalizedEventType === 'payment_finished'
              ? (toPositiveNumber(payload.actually_paid) || toPositiveNumber(payload.pay_amount) || null)
              : undefined,
          },
        });
      }

      // Enregistrer l'événement normalisé
      await recordDonationEvent({
        donationId: donation.id,
        eventType: normalizedEventType,
        provider: 'nowpayments',
        eventId: `${eventId}:normalized`,
        payload: {
          payment_status: paymentStatus,
          price_amount: payload.price_amount,
          pay_amount: payload.pay_amount,
          actually_paid: payload.actually_paid,
          pay_currency: payload.pay_currency,
        },
      });

      // Alerte admin si nécessaire
      if (shouldAlertAdmin) {
        console.warn('[NOWPayments Webhook] ALERTE ADMIN', {
          donationId: donation.id,
          eventType: normalizedEventType,
          ...adminAlertPayload,
        });
      }

      return res.status(200).send('OK');
    } catch (err) {
      console.error('[NOWPayments Notify] Erreur:', describeError(err));
      return res.status(err?.statusCode === 503 ? 503 : 500).send('ERROR');
    }
  });

  // ------------------------------------------------------------
  // Statut public d'un don (page de remerciement, sans données personnelles)
  // ------------------------------------------------------------
  app.get('/api/payments/donations/:id/status', donationStatusLimiter, async (req, res) => {
    try {
      const donationId = String(req.params.id ?? '').trim();
      if (!DONATION_UUID_PATTERN.test(donationId)) {
        return res.status(400).json({ error: 'Identifiant de don invalide.' });
      }

      let donation = await findDonationById(donationId);
      if (!donation) {
        return res.status(404).json({ error: 'Don introuvable.' });
      }

      // Un paiement en ligne non confirmé expire ; un virement reste en attente
      // de rapprochement humain et n'est jamais annulé automatiquement.
      if (donation.status === 'pending'
        && donation.payment_method !== 'bank_transfer'
        && donation.expires_at
        && new Date(donation.expires_at).getTime() < Date.now()) {
        const updated = await markDonationStatus(donation.id, 'cancelled', {
          expectedStatuses: ['pending'],
        });
        if (updated) {
          donation = updated;
          await recordDonationEvent({
            donationId: donation.id,
            eventType: 'payment.expired',
            provider: donation.payment_method,
            eventId: `expired:${donation.id}`,
            payload: { expires_at: donation.expires_at },
          });
        }
      }

      res.set('Cache-Control', 'no-store');
      return res.status(200).json(donationStatusPayload(donation));
    } catch (err) {
      return respondError(res, err, 'Erreur consultation du don.');
    }
  });

  // ------------------------------------------------------------
  // Routes retirées : PayPal, virement bancaire, Mobile Money
  // ------------------------------------------------------------
  const deprecatedRoutes = [
    '/api/payments/paypal/init',
    '/api/payments/paypal/capture',
    '/api/payments/paypal/webhook',
    '/api/payments/bank-transfer/init',
    '/api/payments/bank-transfer/details',
    '/api/payments/cinetpay/init',
    '/api/payments/cinetpay/notify',
    '/api/payments/mobile-money/init',
    '/api/payments/mobile_money/init',
    '/api/payments/telecom/init',
  ];

  for (const route of deprecatedRoutes) {
    app.all(route, (req, res) => {
      res.status(410).json({
        error: 'Ce moyen de paiement a été retiré. Seuls les paiements en cryptomonnaies via NOWPayments sont disponibles.',
        code: 'PAYMENT_METHOD_GONE',
      });
    });
  }
}