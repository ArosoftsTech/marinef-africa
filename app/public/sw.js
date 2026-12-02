// ═══════════════════════════════════════════════════════════════════
// Marine Foundation Africa — Service Worker
// Version injectée par appVersionPlugin.ts à chaque build.
// Chaque build produit un CACHE_NAME unique → les anciens caches
// sont automatiquement purgés à l'activation.
// ═══════════════════════════════════════════════════════════════════

const BUILD_VERSION = '__BUILD_VERSION__';
const CACHE_NAME    = `marinef-v3-${BUILD_VERSION}`;

// ───────────────────────────────────────────────────────────────────
// Ressources à précacher (statiques, stables entre déploiements)
// ───────────────────────────────────────────────────────────────────
const PRECACHE_ASSETS = [
  '/logo.svg',
  '/logo Marinf icon.svg',
  '/logo Marinf icon bleu.svg',
  '/logo-title-white Africa.svg',
  '/logo-title-white Africa.png',
  '/admin-login-bg.png',
  '/manifest.json',
];

// ───────────────────────────────────────────────────────────────────
// Bypass complet (jamais de cache applicatif) :
//  • Toute requête vers Supabase (auth, rest, storage, realtime, functions)
//  • /api/* du domaine
//  • /version.json (polling de version côté client)
//  • /sw.js lui-même
//  • Requêtes non-GET
// ───────────────────────────────────────────────────────────────────
function isBypassed(url) {
  if (url.hostname.endsWith('.supabase.co'))      return true;  // toutes les routes Supabase
  if (url.pathname.startsWith('/auth/v1'))        return true;
  if (url.pathname.startsWith('/rest/v1'))        return true;
  if (url.pathname.startsWith('/storage/v1'))     return true;
  if (url.pathname.startsWith('/realtime'))       return true;
  if (url.pathname.startsWith('/functions/v1'))   return true;
  if (url.pathname.startsWith('/api/'))           return true;
  if (url.pathname === '/version.json')           return true;
  if (url.pathname === '/sw.js')                  return true;
  return false;
}

// ───────────────────────────────────────────────────────────────────
// INSTALL
// Précache les assets statiques. skipWaiting() pour prendre le
// contrôle immédiatement sans attendre la fermeture des onglets.
// ───────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        PRECACHE_ASSETS.map((asset) =>
          cache.add(asset).catch(() => {
            // Tolérance : un 404 sur une ressource optionnelle ne bloque pas l'install
          })
        )
      )
    )
  );
  // Activation immédiate : n'attend pas que les anciens onglets se ferment
  self.skipWaiting();
});

// ───────────────────────────────────────────────────────────────────
// ACTIVATE
// 1. Supprime TOUS les anciens caches (nom ≠ CACHE_NAME actuel).
// 2. clients.claim() pour prendre le contrôle de tous les onglets
//    ouverts sans rechargement forcé côté SW.
//    (Le rechargement est déclenché côté client via controllerchange.)
// ───────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => {
            console.log(`[SW] Purge cache obsolète : ${key}`);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ───────────────────────────────────────────────────────────────────
// FETCH
// Stratégies par type de ressource :
//
//  1. Ressources bypassées              → réseau direct (pas de SW)
//  2. Navigation (HTML)                 → Network-First, timeout 3 s,
//                                          secours cache si hors-ligne
//  3. /assets/* avec hash               → Cache-First (immuable)
//  4. /locales/* (fichiers i18n JSON)   → Network-First (peut changer)
//  5. Tout le reste sur le même origin  → Network-First, secours cache
// ───────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. Bypass total
  if (isBypassed(url)) return;

  // Cross-origin non-Supabase (Google Fonts, Translate, etc.) → réseau direct
  if (url.origin !== self.location.origin) return;

  // 2. Navigation HTML — Network-First avec timeout
  if (event.request.mode === 'navigate') {
    event.respondWith(networkFirstWithTimeout(event.request, 3000));
    return;
  }

  // 3. Assets versionnés avec hash (Cache-First, immutable)
  const isHashedAsset = /^\/assets\/.+-[A-Za-z0-9_-]{6,}\.(js|mjs|css|woff2?|png|jpe?g|svg|webp|avif)$/.test(url.pathname);
  if (isHashedAsset) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  // 4. Fichiers i18n — Network-First (peuvent être mis à jour entre deux builds)
  if (url.pathname.startsWith('/locales/')) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // 5. Tout le reste sur le même origin — Network-First
  event.respondWith(networkFirst(event.request));
});

// ───────────────────────────────────────────────────────────────────
// Helpers de stratégie
// ───────────────────────────────────────────────────────────────────

/**
 * Network-First avec timeout.
 * Si le réseau répond en moins de `timeoutMs` → on sert et on met à jour le cache.
 * Si timeout ou offline → on sert le cache ; si absent → on sert index.html.
 */
async function networkFirstWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(request, {
      signal: controller.signal,
      cache: 'no-store',          // force le réseau, ignore le cache HTTP
    });
    clearTimeout(tid);

    if (response && response.ok) {
      const clone = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
    }
    return response;
  } catch {
    clearTimeout(tid);
    // Offline ou timeout → cache
    const cached = await caches.match('/index.html') || await caches.match('/');
    if (cached) return cached;
    // Dernier recours : réponse vide avec 503
    return new Response('<h1>Hors ligne</h1>', {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}

/**
 * Network-First sans timeout (fichiers JSON de config, locales, etc.)
 */
async function networkFirst(request) {
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) {
      const clone = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response('Hors ligne', { status: 503 });
  }
}

/**
 * Cache-First — pour les assets avec hash (immutables).
 */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.status === 200) {
    const clone = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
  }
  return response;
}

// ───────────────────────────────────────────────────────────────────
// MESSAGES (depuis les clients)
// ───────────────────────────────────────────────────────────────────
self.addEventListener('message', (event) => {
  // Demande de vérification périodique déclenchée depuis le client
  if (event.data && event.data.type === 'CHECK_UPDATE') {
    self.registration.update().catch(() => {});
    return;
  }

  // Nettoyage manuel des caches (debug / dev tools)
  if (event.data && event.data.type === 'CLEAR_CACHES') {
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => {});
    return;
  }

  // Redirection de notifications push vers un onglet existant
  if (event.data && event.data.type === 'NAVIGATE') {
    const { view } = event.data.payload || {};
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      clients.forEach((client) => {
        client.postMessage({ type: 'NAVIGATE', payload: event.data.payload });
      });
    });
    return;
  }

  // Affichage d'une notification à la demande
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const payload = event.data.payload;
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon || '/logo.svg',
      badge: payload.badge || '/logo.svg',
      tag: payload.tag || 'marinef-message',
      data: payload.data || {},
      actions: payload.actions || [
        { action: 'open',    title: 'Ouvrir' },
        { action: 'dismiss', title: 'Ignorer' },
      ],
      requireInteraction: payload.requireInteraction ?? true,
      vibrate: [200, 100, 200],
    });
    return;
  }
});

// ═══════════════════════════════════════════════════════════════════
// PUSH NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════
self.addEventListener('push', (event) => {
  let data = { title: 'Marine Foundation Africa', body: 'Nouvelle notification' };
  if (event.data) {
    try { data = event.data.json(); }
    catch { data.body = event.data.text() || data.body; }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || '/logo.svg',
      badge: data.badge || '/logo.svg',
      tag: data.tag || 'marinef-default',
      data: data.data || {},
      actions: data.actions || [
        { action: 'open',    title: 'Ouvrir' },
        { action: 'dismiss', title: 'Ignorer' },
      ],
      requireInteraction: data.requireInteraction ?? true,
      vibrate: [200, 100, 200],
      silent: false,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  const { data = {}, action } = event.notification;
  event.notification.close();
  if (action === 'dismiss') return;

  let targetUrl = data.url || '/';
  if (data.postId) targetUrl = `/?view=blog&id=${encodeURIComponent(data.postId)}`;
  if (data.view)   targetUrl = `/#${encodeURIComponent(data.view)}`;

  // Sécurité : uniquement same-origin
  try {
    const u = new URL(targetUrl, self.location.origin);
    if (u.origin !== self.location.origin || (u.protocol !== 'http:' && u.protocol !== 'https:')) {
      targetUrl = '/';
    } else {
      targetUrl = u.href;
    }
  } catch { targetUrl = '/'; }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clients) => {
      for (const client of clients) {
        if (client.url.includes(self.location.host) && 'focus' in client) {
          await client.focus();
          client.postMessage({ type: 'NAVIGATE', payload: { view: data.view, postId: data.postId, url: targetUrl } });
          return;
        }
      }
      await self.clients.openWindow(targetUrl);
    })
  );
});
