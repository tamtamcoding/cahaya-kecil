'use strict';
// Saves a section on the device, for the games, stories and languages.
// The saved copy opens straight away, even on a weak signal. A newer one is fetched quietly
// afterwards and is there the next time the section is opened.
function saveOffline(CACHE, FILES) {
  const WANTED = new Set(FILES.map(file => new URL(file, self.registration.scope).href));

  self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()));
  });
  self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

  // All the files or none, so that old and new ones are never mixed.
  async function refresh() {
    await new Promise(done => setTimeout(done, 1500)); // lets the page open first
    const fresh = await Promise.all([...WANTED].map(async address => [address, await fetch(address, { cache: 'no-cache' })]));
    if (!fresh.every(([, response]) => response.ok)) return;
    const cache = await caches.open(CACHE);
    await Promise.all(fresh.map(([address, response]) => cache.put(address, response)));
  }

  self.addEventListener('fetch', event => {
    const { request } = event;
    const address = request.url.split(/[?#]/)[0];
    if (request.method !== 'GET' || !WANTED.has(address)) return;
    event.respondWith(caches.open(CACHE).then(cache => cache.match(address)).then(saved => saved || fetch(request)));
    if (request.mode === 'navigate') event.waitUntil(refresh().catch(() => { /* no internet, so keep the saved copy */ }));
  });
}
