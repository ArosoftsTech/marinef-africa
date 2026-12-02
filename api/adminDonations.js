import { supabase } from './supabaseClient.js';

const ALLOWED_STATUSES = new Set([
  'pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'disputed',
  'succeeded', 'expired', 'disputed',
]);

const LEGACY_MOBILE_MONEY = new Set(['cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom']);
const LEGACY_PAYMENT_METHODS = new Set(['stripe', 'paypal', 'bank_transfer', 'crypto']);

// Seules les méthodes actuelles sont listées (nowpayments = NOWPayments)
const METHOD_LABELS = {
  nowpayments: 'Cryptomonnaies (NOWPayments)',
  // crypto est maintenant un alias historique pour nowpayments
};

const STATUS_LABELS = {
  pending: 'En attente',
  processing: 'En cours',
  completed: 'Confirmé',
  failed: 'Échec',
  cancelled: 'Annulé',
  refunded: 'Remboursé',
  disputed: 'Litige',
};

function safeInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function cleanSearch(value) {
  return String(value ?? '')
    .trim()
    .slice(0, 100)
    .replace(/[,()%]/g, ' ')
    .replace(/\s+/g, ' ');
}

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function methodLabel(method) {
  if (!method) return 'Non renseigné';
  if (method === 'nowpayments') return 'Cryptomonnaies (NOWPayments)';
  if (LEGACY_PAYMENT_METHODS.has(method)) {
    const legacyLabels = {
      stripe: 'Carte bancaire (historique)',
      paypal: 'PayPal (historique)',
      bank_transfer: 'Virement bancaire (historique)',
      crypto: 'Cryptomonnaies (ancien)',
    };
    return legacyLabels[method] || `${method} (historique)`;
  }
  if (LEGACY_MOBILE_MONEY.has(method)) {
    return 'Mobile Money (historique)';
  }
  return method;
}

function serializeDonation(row) {
  return {
    id: row.id,
    created_at: row.created_at,
    confirmed_at: row.confirmed_at || null,
    reference: row.receipt_number || null,
    provider_ref: row.provider_ref || row.gateway_payment_id || null,
    donor_name: row.is_anonymous ? 'Donateur anonyme' : (row.donor_name || null),
    email: row.email || null,
    amount: Number(row.amount_fiat ?? row.amount ?? 0),
    currency: row.fiat_currency || row.currency || 'USD',
    project: row.project || null,
    contribution_type: row.contribution_type || 'don',
    payment_method: row.payment_method || null,
    method_label: methodLabel(row.payment_method),
    status: row.status || 'pending',
    status_label: { pending: 'En attente', processing: 'En cours', completed: 'Confirmé', failed: 'Échec', cancelled: 'Annulé', refunded: 'Remboursé', disputed: 'Litige' }[row.status] || row.status || 'Inconnu',
    is_test: Boolean(row.is_test),
    is_anonymous: Boolean(row.is_anonymous),
    is_legacy_mobile_money: ['cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom'].includes(row.payment_method),
    message: row.message || null,
    frequency: row.frequency || 'once',
    expires_at: row.expires_at || null,
  };
}

function applyFilters(query, { status, method, q, test }) {
  let filtered = query;
  if (status && ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'disputed'].includes(status)) {
    filtered = filtered.eq('status', status);
  }
  if (method) {
    filtered = filtered.eq('payment_method', method);
  }
  if (test === 'only') {
    filtered = filtered.eq('is_test', true);
  } else if (test === 'exclude') {
    filtered = filtered.eq('is_test', false);
  }
  if (q) {
    const term = `%${q}%`;
    filtered = filtered.or(`donor_name.ilike.${term},email.ilike.${term},receipt_number.ilike.${term}`);
  }
  return filtered;
}

async function loadDonations({ limit, offset, status, method, q, test }) {
  let query = supabase
    .from('donations')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  query = applyFilters(query, { status, method, q, test });

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: data || [], count: count || 0 };
}

async function loadTotals() {
  const { data, error } = await supabase
    .from('admin_donation_totals')
    .select('currency, status, is_test, donation_count, total_amount')
    .order('currency');

  if (!error) return data || [];

  if (error.code !== '42P01' && error.code !== 'PGRST205' && !/does not exist/i.test(error.message)) {
    throw error;
  }

  const { data: rows, error: rowsError } = await supabase
    .from('donations')
    .select('status, currency, fiat_currency, amount, amount_fiat, is_test')
    .limit(5000);
  if (rowsError) throw rowsError;

  const totals = new Map();
  for (const row of rows || []) {
    const currency = row.fiat_currency || row.currency || 'USD';
    const isTest = Boolean(row.is_test);
    const key = `${currency}:${row.status}:${isTest ? 'test' : 'prod'}`;
    const current = totals.get(key) || {
      currency,
      status: row.status,
      is_test: isTest,
      donation_count: 0,
      total_amount: 0,
    };
    current.donation_count += 1;
    current.total_amount += Number(row.amount_fiat ?? row.amount ?? 0);
    totals.set(key, current);
  }
  return Array.from(totals.values());
}

async function loadAlerts() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const { data: donations, error: donationsError } = await supabase
    .from('donations')
    .select('id, receipt_number, donor_name, amount, amount_fiat, fiat_currency, currency, payment_method, status, created_at, is_test')
    .in('status', ['failed', 'refunded', 'disputed'])
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(25);
  if (donationsError) throw donationsError;

  const { data: events, error: eventsError } = await supabase
    .from('donation_events')
    .select('id, donation_id, event_type, provider, event_id, payload, created_at')
    .or('event_type.ilike.%mismatch%,event_type.ilike.%init_failed%,event_type.ilike.%disputed%')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(25);
  if (eventsError) throw eventsError;

  return {
    donations: (donations || []).map(serializeDonation),
    events: events || [],
  };
}

export function registerAdminDonationRoutes(app, requireAdmin) {
  app.get('/api/admin/donations', requireAdmin, async (req, res) => {
    try {
      const limit = Math.min(Math.max(Number.parseInt(String(req.query.limit ?? ''), 10) || 200, 1), 500);
      const offset = Math.max(Number.parseInt(String(req.query.offset ?? ''), 10) || 0, 0);
      const status = typeof req.query.status === 'string' ? req.query.status : '';
      const method = typeof req.query.method === 'string' ? req.query.method : '';
      const q = String(req.query.q ?? '').trim().slice(0, 100).replace(/[,()%]/g, ' ').replace(/\s+/g, ' ');
      const test = ['all', 'only', 'exclude'].includes(req.query.test) ? req.query.test : 'all';

      const { rows, count } = await loadDonations({ limit, offset, status, method, q, test });
      res.set('Cache-Control', 'no-store');
      return res.json({
        donations: rows.map((row) => ({
          id: row.id,
          created_at: row.created_at,
          confirmed_at: row.confirmed_at || null,
          reference: row.receipt_number || null,
          provider_ref: row.provider_ref || row.gateway_payment_id || null,
          donor_name: row.is_anonymous ? 'Donateur anonyme' : (row.donor_name || null),
          email: row.email || null,
          amount: Number(row.amount_fiat ?? row.amount ?? 0),
          currency: row.fiat_currency || row.currency || 'USD',
          project: row.project || null,
          contribution_type: row.contribution_type || 'don',
          payment_method: row.payment_method || null,
          method_label: (() => {
            const m = row.payment_method;
            if (!m) return 'Non renseigné';
            if (m === 'nowpayments') return 'Cryptomonnaies (NOWPayments)';
            if (m === 'crypto') return 'Cryptomonnaies (ancien)';
            if (['cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom'].includes(m)) return 'Mobile Money (historique)';
            if (m === 'paypal') return 'PayPal (historique)';
            if (m === 'bank_transfer') return 'Virement bancaire (historique)';
            if (m === 'stripe') return 'Carte bancaire (historique)';
            return m;
          })(),
          status: row.status || 'pending',
          status_label: { pending: 'En attente', processing: 'En cours', completed: 'Confirmé', failed: 'Échec', cancelled: 'Annulé', refunded: 'Remboursé', disputed: 'Litige' }[row.status] || row.status || 'Inconnu',
          is_test: Boolean(row.is_test),
          is_anonymous: Boolean(row.is_anonymous),
          is_legacy_mobile_money: ['cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom'].includes(row.payment_method),
          message: row.message || null,
          frequency: row.frequency || 'once',
          expires_at: row.expires_at || null,
        })),
        total: count,
        limit,
        offset,
        filters: { status, method, q, test },
      });
    } catch (err) {
      console.error('[Admin Donations] list failed:', err.message);
      return res.status(500).json({ error: 'Impossible de charger les dons.' });
    }
  });

  app.get('/api/admin/donations/summary', requireAdmin, async (req, res) => {
    try {
      const [totals, alerts] = await Promise.all([loadTotals(), loadAlerts()]);
      res.set('Cache-Control', 'no-store');
      return res.json({
        totals,
        alerts: {
          donations_count: alerts.donations.length,
          events_count: alerts.events.length,
        },
      });
    } catch (err) {
      console.error('[Admin Donations] summary failed:', err.message);
      return res.status(500).json({ error: 'Impossible de charger le résumé des dons.' });
    }
  });

  app.get('/api/admin/donations/alerts', requireAdmin, async (req, res) => {
    try {
      const alerts = await loadAlerts();
      res.set('Cache-Control', 'no-store');
      return res.json(alerts);
    } catch (err) {
      console.error('[Admin Donations] alerts failed:', err.message);
      return res.status(500).json({ error: 'Impossible de charger les alertes.' });
    }
  });

  app.get('/api/admin/donations/export', requireAdmin, async (req, res) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : '';
      const method = typeof req.query.method === 'string' ? req.query.method : '';
      const q = String(req.query.q ?? '').trim().slice(0, 100).replace(/[,()%]/g, ' ').replace(/\s+/g, ' ');
      const test = ['all', 'only', 'exclude'].includes(req.query.test) ? req.query.test : 'all';

      const { rows } = await loadDonations({
        limit: 5000,
        offset: 0,
        status,
        method,
        q,
        test,
      });

      const header = [
        'Date', 'Référence', 'Donateur', 'Email', 'Montant', 'Devise',
        'Type', 'Projet', 'Moyen de paiement', 'Statut', 'Test', 'Référence fournisseur',
      ];
      const lines = [header.map(csvCell).join(';')];
      for (const row of rows) {
        const donation = {
          created_at: row.created_at,
          reference: row.receipt_number,
          donor_name: row.is_anonymous ? 'Donateur anonyme' : (row.donor_name || null),
          email: row.email,
          amount: Number(row.amount_fiat ?? row.amount ?? 0),
          currency: row.fiat_currency || row.currency || 'USD',
          contribution_type: row.contribution_type || 'don',
          project: row.project,
          method_label: methodLabel(row.payment_method),
          status_label: { pending: 'En attente', processing: 'En cours', completed: 'Confirmé', failed: 'Échec', cancelled: 'Annulé', refunded: 'Remboursé', disputed: 'Litige' }[row.status] || row.status || 'Inconnu',
          is_test: Boolean(row.is_test) ? 'Oui' : 'Non',
          provider_ref: row.provider_ref || row.gateway_payment_id || null,
        };
        lines.push([
          donation.created_at,
          donation.reference,
          donation.donor_name,
          donation.email,
          donation.amount,
          donation.currency,
          donation.contribution_type,
          donation.project,
          donation.method_label,
          donation.status_label,
          donation.is_test,
          donation.provider_ref,
        ].map(csvCell).join(';'));
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="dons-marinef-${new Date().toISOString().slice(0, 10)}.csv"`);
      return res.send(`\uFEFF${lines.join('\r\n')}`);
    } catch (err) {
      console.error('[Admin Donations] export failed:', err.message);
      return res.status(500).json({ error: 'Impossible d\'exporter les dons.' });
    }
  });
}