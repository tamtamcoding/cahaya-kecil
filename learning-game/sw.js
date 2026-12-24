'use strict';
// Always tries the internet first, so updates show up straight away. Uses the saved copy when offline.
const CACHE = 'learning-game';
const FILES = ['./', 'style.css', 'night.js', 'sound.js', 'game.js', 'manifest.webmanifest', 'firefly.svg', 'firefly-180.png', 'firefly-192.png', 'firefly-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    try {
      // With a saved copy ready, don't leave a child waiting on a weak signal.
      const response = await fetch(request.url, { cache: 'no-cache', signal: saved ? AbortSignal.timeout(4000) : undefined });
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
