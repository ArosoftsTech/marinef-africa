import { apiGet } from './api';
import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface AdminDonation {
  id: string;
  created_at: string | null;
  confirmed_at: string | null;
  reference: string | null;
  provider_ref: string | null;
  donor_name: string | null;
  email: string | null;
  amount: number;
  currency: string;
  project: string | null;
  contribution_type: string;
  payment_method: string | null;
  method_label: string;
  status: string;
  status_label: string;
  is_test: boolean;
  is_anonymous: boolean;
  is_legacy_mobile_money: boolean;
  message: string | null;
  frequency: string;
  expires_at: string | null;
}

export interface AdminDonationTotal {
  currency: string;
  status: string;
  is_test: boolean;
  donation_count: number;
  total_amount: number;
}

export interface AdminDonationAlertEvent {
  id: string;
  donation_id: string | null;
  event_type: string;
  provider: string | null;
  event_id: string | null;
  payload: unknown;
  created_at: string;
}

export interface AdminDonationAlerts {
  donations: AdminDonation[];
  events: AdminDonationAlertEvent[];
}

export interface AdminDonationSummary {
  totals: AdminDonationTotal[];
  alerts: {
    donations_count: number;
    events_count: number;
  };
}

export interface AdminDonationFilters {
  q?: string;
  status?: string;
  method?: string;
  test?: 'all' | 'only' | 'exclude';
  limit?: number;
  offset?: number;
}

export interface AdminDonationsResponse {
  donations: AdminDonation[];
  total: number;
  limit: number;
  offset: number;
  filters: {
    status: string;
    method: string;
    q: string;
    test: string;
  };
}

function buildQuery(filters: AdminDonationFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.status) params.set('status', filters.status);
  if (filters.method) params.set('method', filters.method);
  if (filters.test) params.set('test', filters.test);
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.offset) params.set('offset', String(filters.offset));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function fetchAdminDonations(filters: AdminDonationFilters = {}) {
  return apiGet(`/api/admin/donations${buildQuery(filters)}`) as Promise<AdminDonationsResponse>;
}

export function fetchAdminDonationSummary() {
  return apiGet('/api/admin/donations/summary') as Promise<AdminDonationSummary>;
}

export function fetchAdminDonationAlerts() {
  return apiGet('/api/admin/donations/alerts') as Promise<AdminDonationAlerts>;
}

export async function downloadAdminDonationsCsv(filters: AdminDonationFilters = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Session administrateur expirée. Reconnectez-vous.');
  }

  const response = await fetch(`${API_BASE}/api/admin/donations/export${buildQuery(filters)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'text/csv',
    },
  });

  if (!response.ok) {
    let message = `Export impossible (${response.status}).`;
    try {
      const payload = await response.json();
      if (payload?.error) message = payload.error;
    } catch {
      // Réponse non JSON : conserver le message générique.
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `dons-marinef-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
