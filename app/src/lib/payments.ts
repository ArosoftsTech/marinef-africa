// ============================================================
// CLIENT DES PAIEMENTS — NOWPayments (cryptomonnaies) uniquement
// ============================================================
// Toutes les confirmations viennent du serveur. Aucun statut « payé »
// n'est déduit côté navigateur. Les initiations n'utilisent pas le
// retry automatique de `lib/api.ts` : une nouvelle tentative après une
// réponse perdue créerait un second don en attente.
// ============================================================

const API_BASE = import.meta.env.VITE_API_URL || '';

export type PaymentMethodId = 'nowpayments';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  provider: string;
  available: boolean;
  test_mode: boolean;
  webhook_configured: boolean;
  currency?: string;
  reason: string | null;
}

export interface PaymentMethodsResponse {
  mode: 'sandbox' | 'production';
  test_mode: boolean;
  currency: string;
  min_amount: number;
  max_amount: number;
  methods: PaymentMethodInfo[];
}

export interface PublicCurrencyStats {
  currency: string;
  donation_count: number;
  total_amount: number;
  last_confirmed_at: string | null;
}

export interface PublicStatsResponse {
  available: boolean;
  currencies: PublicCurrencyStats[];
}

export interface ProjectOption {
  id: string;
  title?: string | null;
  name?: string | null;
}

export type DonationStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'disputed'
  | 'expired';

export interface DonationStatusResponse {
  id: string;
  status: DonationStatus;
  amount: number;
  currency: string;
  payment_method: PaymentMethodId | string;
  contribution_type: string;
  is_test: boolean;
  receipt_number: string | null;
  provider_ref: string | null;
  project: string | null;
  frequency: string;
  crypto_address: string | null;
  amount_crypto: number | null;
  crypto_currency: string | null;
  crypto_network: string | null;
  payment_url: string | null;
  confirmed_at: string | null;
  expires_at: string | null;
  created_at: string | null;
}

export interface CheckoutInitResponse {
  donation_id: string;
  reference: string;
  status: string;
  payment_id: string;
  pay_address: string | null;
  pay_amount: number | null;
  pay_currency: string;
  price_amount: number;
  price_currency: string;
  expires_at: string;
  payment_url: string;
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (!response.ok) {
    let message = `Erreur ${response.status}`;
    try {
      const payload = await response.json();
      if (payload?.error) message = payload.error;
    } catch {
      // Réponse non JSON : conserver le message générique.
    }
    const error = new Error(message);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return response.json() as Promise<T>;
}

export function getPaymentMethods(signal?: AbortSignal) {
  return request<PaymentMethodsResponse>('/api/payments/methods', { signal });
}

export function getPublicStats(signal?: AbortSignal) {
  return request<PublicStatsResponse>('/api/payments/stats', { signal });
}

export function getProjects(signal?: AbortSignal) {
  return request<ProjectOption[]>('/api/data/projects?order=title', { signal });
}

export function initCryptoPayment(body: Record<string, unknown>) {
  return request<CheckoutInitResponse>('/api/payments/crypto/init', { method: 'POST', body });
}

export function getDonationStatus(donationId: string) {
  return request<DonationStatusResponse>(
    `/api/payments/donations/${encodeURIComponent(donationId)}/status`,
  );
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}