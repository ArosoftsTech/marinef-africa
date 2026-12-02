import crypto from 'crypto';
import https from 'https';
import fetch from 'node-fetch';
import { getCryptoConfig } from './paymentConfig.js';

const NOWPAYMENTS_AGENT = new https.Agent({ family: 4 });

function providerError(message, statusCode = 502) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

// ============================================================
// NOWPAYMENTS — cryptomonnaies (seul prestataire)
// ============================================================

export async function nowpaymentsCreatePayment({
  amount,
  payCurrency,
  reference,
  description,
  callbackUrl,
}) {
  const config = getCryptoConfig();
  if (!config.available) throw providerError('NOWPayments n\'est pas configuré.', 503);

  const response = await fetch(`${config.apiUrl}/payment`, {
    method: 'POST',
    agent: NOWPAYMENTS_AGENT,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-api-key': config.apiKey,
    },
    body: JSON.stringify({
      price_amount: amount,
      price_currency: 'usd',
      pay_currency: payCurrency,
      order_id: reference,
      order_description: description,
      ipn_callback_url: callbackUrl,
    }),
  });

  const data = await readJson(response);
  if (!response.ok || !data?.payment_id) {
    throw providerError(data?.message || 'Création du paiement crypto refusée.');
  }
  return data;
}

export async function nowpaymentsGetPayment(paymentId) {
  const config = getCryptoConfig();
  if (!config.available) throw providerError('NOWPayments n\'est pas configuré.', 503);

  const response = await fetch(`${config.apiUrl}/payment/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    agent: NOWPAYMENTS_AGENT,
    headers: { Accept: 'application/json', 'x-api-key': config.apiKey },
  });

  if (response.status === 404) return null;

  const data = await readJson(response);
  if (!response.ok) {
    throw providerError(data?.message || 'Paiement crypto introuvable.');
  }
  return data;
}

/**
 * NOWPayments signe le corps JSON avec les clés triées (HMAC SHA-512).
 */
export function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function nowpaymentsVerifySignature(body, signature, secret) {
  if (!body || !signature || !secret) return false;

  const expected = crypto
    .createHmac('sha512', secret)
    .update(stableStringify(body))
    .digest('hex');
  const provided = String(signature).trim().toLowerCase();
  const expectedBuffer = Buffer.from(expected, 'utf8');
  const providedBuffer = Buffer.from(provided, 'utf8');

  return expectedBuffer.length === providedBuffer.length
    && crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}
