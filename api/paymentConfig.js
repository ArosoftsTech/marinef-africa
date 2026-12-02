import crypto from 'crypto';

export const PAYMENT_MODE = (readEnv('PAYMENTS_MODE') || 'sandbox').toLowerCase() === 'production'
  ? 'production'
  : 'sandbox';

export const IS_TEST_MODE = PAYMENT_MODE !== 'production';
export const DEFAULT_CURRENCY = 'USD';
export const SUPPORTED_CURRENCIES = new Set(['USD', 'EUR']);
export const CONTRIBUTION_TYPES = new Set(['don', 'participation', 'investissement']);
export const MIN_DONATION_AMOUNT = 1;
export const MAX_DONATION_AMOUNT = 1_000_000;
export const DONATION_EXPIRY_HOURS = 24;

export function readEnv(name) {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

export function requireEnv(...names) {
  const missing = names.filter((name) => !readEnv(name));
  if (missing.length > 0) {
    const error = new Error(`Configuration serveur manquante : ${missing.join(', ')}`);
    error.statusCode = 503;
    throw error;
  }
}

export function getAppUrl() {
  const appUrl = readEnv('APP_URL').replace(/\/+$/, '');
  if (!appUrl) {
    const error = new Error('Configuration serveur manquante : APP_URL');
    error.statusCode = 503;
    throw error;
  }
  return appUrl;
}

export function getFrontendUrl() {
  const frontendUrl = (readEnv('FRONTEND_URL') || readEnv('APP_URL')).replace(/\/+$/, '');
  if (!frontendUrl) {
    const error = new Error('Configuration serveur manquante : FRONTEND_URL');
    error.statusCode = 503;
    throw error;
  }
  return frontendUrl;
}

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function cleanText(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function toPositiveNumber(value) {
  const parsed = typeof value === 'number'
    ? value
    : Number.parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function buildReference(prefix) {
  const random = crypto.randomInt(1000, 9999);
  return `MF-${prefix}-${Date.now()}-${random}`;
}

export function buildExpiryDate(hours = DONATION_EXPIRY_HOURS) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export function normalizeContributionType(value) {
  return CONTRIBUTION_TYPES.has(value) ? value : 'don';
}

export function normalizeCurrency(value) {
  const currency = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return SUPPORTED_CURRENCIES.has(currency) ? currency : DEFAULT_CURRENCY;
}

/**
 * Configuration NOWPayments — cryptomonnaies (montants de référence en USD)
 * Par défaut : environnement sandbox (api-sandbox.nowpayments.io/v1)
 * En production : définir NOWPAYMENTS_ENV=production et NOWPAYMENTS_API_URL=https://api.nowpayments.io/v1
 */
export function getCryptoConfig() {
  const apiKey = readEnv('NOWPAYMENTS_API_KEY');
  const ipnSecret = readEnv('NOWPAYMENTS_IPN_SECRET');
  const env = (readEnv('NOWPAYMENTS_ENV') || 'sandbox').toLowerCase();
  const defaultApiUrl = env === 'production'
    ? 'https://api.nowpayments.io/v1'
    : 'https://api-sandbox.nowpayments.io/v1';
  const apiUrl = (readEnv('NOWPAYMENTS_API_URL') || defaultApiUrl).replace(/\/+$/, '');
  return {
    apiKey,
    ipnSecret,
    apiUrl,
    env,
    available: Boolean(apiKey && ipnSecret),
    webhookConfigured: Boolean(ipnSecret),
  };
}

export function isTestDonation(paymentMethod) {
  if (PAYMENT_MODE !== 'production') return true;
  if (paymentMethod === 'nowpayments') {
    return getCryptoConfig().env === 'sandbox';
  }
  return false;
}

/**
 * Liste publique des moyens de paiement. Aucun secret n'est renvoyé.
 * `reason` explique honnêtement pourquoi une méthode est désactivée.
 * Seule NOWPayments (crypto) est maintenant supportée.
 */
export function getPaymentMethods() {
  const crypto = getCryptoConfig();

  const methods = [
    {
      id: 'nowpayments',
      label: 'Cryptomonnaies',
      provider: 'NOWPayments',
      available: crypto.available,
      test_mode: PAYMENT_MODE !== 'production' || crypto.apiUrl.includes('sandbox'),
      webhook_configured: crypto.webhookConfigured,
      reason: crypto.available
        ? null
        : 'Le paiement en cryptomonnaies n\'est pas encore configuré.',
    },
  ];

  return {
    mode: PAYMENT_MODE,
    test_mode: PAYMENT_MODE !== 'production' || methods.some((method) => method.test_mode),
    currency: DEFAULT_CURRENCY,
    min_amount: MIN_DONATION_AMOUNT,
    max_amount: MAX_DONATION_AMOUNT,
    methods,
  };
}

// Pas de coordonnées bancaires exposées publiquement
export function publicBankDetails() {
  return null;
}