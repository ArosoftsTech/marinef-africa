import { supabase, supabaseAnonKey } from './supabase';
import { logger } from './logger';

const API_BASE = import.meta.env.VITE_API_URL || '';

// ============================================================
// EXPONENTIAL BACKOFF RETRY
// ============================================================

interface RetryConfig {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

const DEFAULT_RETRY: RetryConfig = {
  maxRetries: 3,
  baseDelayMs: 1000,   // 1s then 2s then 4s
  maxDelayMs: 15000,    // plafond à 15s
};

/**
 * Calcule le délai d'attente avec exponential backoff + jitter.
 * Si le serveur renvoie un header Retry-After, il est prioritaire.
 */
function computeDelay(
  res: Response,
  attempt: number,
  config: RetryConfig,
): number {
  // 1. Retry-After header fourni par le serveur (express-rate-limit le définit)
  const retryAfter = res.headers.get('Retry-After');
  if (retryAfter) {
    const seconds = parseInt(retryAfter, 10);
    if (!isNaN(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, config.maxDelayMs);
    }
  }

  // 2. Exponential backoff : baseDelay * 2^attempt
  const attemptNumber = config.maxRetries - attempt; // 0, 1, 2...
  const exponentialDelay = config.baseDelayMs * Math.pow(2, attemptNumber);

  // 3. Ajouter un jitter aléatoire (±25%) pour éviter le thundering herd
  const jitter = 0.75 + Math.random() * 0.5; // entre 0.75 et 1.25

  return Math.min(exponentialDelay * jitter, config.maxDelayMs);
}

/**
 * Wrapper fetch avec retry automatique sur les réponses 429.
 * Les autres codes d'erreur sont propagés immédiatement.
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  config: RetryConfig = DEFAULT_RETRY,
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = config.maxRetries; attempt >= 0; attempt--) {
    try {
      const res = await fetch(url, options);

      if (res.status === 429 && attempt > 0) {
        const delay = computeDelay(res, attempt, config);
        console.log(`[RETRY DEBUG] ⚠️ 429 reçue — attente ${Math.round(delay)}ms, tentatives restantes: ${attempt}/${config.maxRetries}`);
        logger.warn(`[API Retry] 429 Too Many Requests — retry dans ${Math.round(delay)}ms (tentatives restantes: ${attempt})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      if (attempt < config.maxRetries) {
        console.log(`[RETRY DEBUG] ✅ Requête réussie après ${config.maxRetries - attempt} tentative(s)`);
      }

      return res; // Succès ou erreur non-429 → on retourne la réponse
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      // Network error (fetch a échoué) — on retente si on a encore des essais
      if (attempt > 0) {
        const delay = config.baseDelayMs * Math.pow(2, config.maxRetries - attempt);
        console.log(`[RETRY DEBUG] 🔴 Erreur réseau — attente ${Math.round(delay)}ms, tentatives restantes: ${attempt}/${config.maxRetries}`, lastError.message);
        logger.warn(`[API Retry] Network error — retry dans ${Math.round(delay)}ms (tentatives restantes: ${attempt})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
    }
  }

  console.log(`[RETRY DEBUG] ❌ Toutes les tentatives épuisées — ${lastError?.message || 'échec inconnu'}`);
  throw lastError || new Error('La requête a échoué après plusieurs tentatives');
}

// ============================================================
// AUTH HEADERS
// ============================================================

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      return { 'Authorization': `Bearer ${session.access_token}` };
    }
  } catch (err) {
    logger.warn('[API Auth] Failed to read auth session:', err);
  }
  if (supabaseAnonKey) {
    return { 'x-api-key': supabaseAnonKey };
  }
  return {};
}

/**
 * Extrait le message d'erreur depuis la réponse JSON, ou utilise le statusText.
 */
async function extractErrorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.error || `Erreur ${res.status}: ${res.statusText}`;
  } catch {
    return `Erreur ${res.status}: ${res.statusText}`;
  }
}

// ============================================================
// PUBLIC API
// ============================================================

export async function apiGet(path: string) {
  const headers = await getAuthHeaders();
  const res = await fetchWithRetry(`${API_BASE}${path}`, {
    headers: {
      ...headers,
      'Accept': 'application/json'
    }
  });
  if (!res.ok) {
    const msg = await extractErrorMessage(res);
    throw new Error(msg);
  }
  return res.json();
}

export async function apiPost(path: string, body: any) {
  const headers = await getAuthHeaders();
  const res = await fetchWithRetry(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const msg = await extractErrorMessage(res);
    throw new Error(msg);
  }
  return res.json();
}

export async function apiPatch(path: string, body: any) {
  const headers = await getAuthHeaders();
  const res = await fetchWithRetry(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const msg = await extractErrorMessage(res);
    throw new Error(msg);
  }
  return res.json();
}

export async function apiDelete(path: string) {
  const headers = await getAuthHeaders();
  const res = await fetchWithRetry(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: {
      ...headers,
      'Accept': 'application/json'
    }
  });
  if (!res.ok) {
    const msg = await extractErrorMessage(res);
    throw new Error(msg);
  }
  return res.json();
}

export async function apiUpload(file: File, filePath: string): Promise<string> {
  const headers = await getAuthHeaders();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('path', filePath);

  const res = await fetchWithRetry(`${API_BASE}/api/upload`, {
    method: 'POST',
    headers: {
      ...headers
    },
    body: formData
  });

  if (!res.ok) {
    const msg = await extractErrorMessage(res);
    throw new Error(msg);
  }

  const data = await res.json();
  return data.publicUrl;
}

export async function apiDeleteUpload(url: string): Promise<boolean> {
  try {
    await apiPost('/api/upload/delete', { url });
    return true;
  } catch (err) {
    console.error('[API Upload Delete] Failed:', err);
    return false;
  }
}
