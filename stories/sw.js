'use strict';
// Saves the story for reading without internet. Always tries the internet first, like the games do.
const CACHE = 'stories';
const FILES = ['./', 'style.css', 'art.js', 'stories.js', '../learning-game/night.js', '../learning-game/sound.js', '../learning-game/firefly.svg', '../learning-game/firefly-180.png'];
const WANTED = new Set(FILES.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event;
  const address = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || !WANTED.has(address)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(address);
    try {
      // With a saved copy ready, don't leave a child waiting on a weak signal.
      const response = await fetch(request.url, { cache: 'no-cache', signal: saved ? AbortSignal.timeout(4000) : undefined });
      if (response.ok) await cache.put(address, response.clone());
      return response;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
