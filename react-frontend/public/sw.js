/**
 * TypingHub service worker — safe for Create React App production builds.
 *
 * Previous version used cache-first for every request and precached dev-only
 * paths (/static/js/bundle.js), which caused stale "old UI" after deploys.
 */

const CACHE_VERSION = 'typinghub-assets-2026-07';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== CACHE_VERSION) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const accept = request.headers.get('accept') || '';

  // App shell / HTML: always hit network first so new deploys show immediately.
  if (request.mode === 'navigate' || accept.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => response)
        .catch(() => caches.match(request).then((r) => r || caches.match('/')))
    );
    return;
  }

  const url = new URL(request.url);

  // Other origins (AdSense, Analytics, fonts, CDNs): leave them to the browser.
  // Passing them through respondWith(fetch()) only added a hop to every ad
  // request and hid them from the page's own network handling.
  if (url.origin !== self.location.origin) return;

  // Hashed CRA assets under /static/ — safe to cache; filenames change each build.
  if (url.pathname.startsWith('/static/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request).then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        });
        return cached || network;
      })
    );
    return;
  }

  // Everything else: network only (API, uploads, etc.)
  event.respondWith(fetch(request));
});
