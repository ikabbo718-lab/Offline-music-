
// Hybrid Music — isolated app-shell service worker

const CACHE = 'hybrid-music-shell-v2';
const CACHE_PREFIX = 'hybrid-music-shell-';

const BASE_URL = self.registration.scope;
const SHELL = [
  BASE_URL,
  new URL('manifest.webmanifest', BASE_URL).href,
  new URL('icon.svg', BASE_URL).href,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) =>
              key.startsWith(CACHE_PREFIX) && key !== CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept external APIs or media providers.
  if (url.origin !== self.location.origin) return;

  // Only handle requests inside this app's deployment path.
  if (!url.href.startsWith(BASE_URL)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE).then((cache) =>
              cache.put(BASE_URL, copy)
            );
          }

          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          return (
            await cache.match(BASE_URL)
          ) || Response.error();
        })
    );

    return;
  }

  // App-specific cache only.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);

      const network = fetch(req)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            cache.put(req, response.clone());
          }

          return response;
        })
        .catch(() => cached || Response.error());

      return cached || network;
    })
  );
});
