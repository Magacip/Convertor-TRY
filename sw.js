
const CACHE = 'conversor-try-v3';

const FILES = [
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys
        .filter(key =>
          key.startsWith('conversor-try-')
          && key !== CACHE)
        .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(
    self.registration.scope
  )) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(
          event.request, response.clone()
        );
      }
      return response;
    } catch {
      return await cache.match(event.request)
        || (event.request.mode === 'navigate'
          ? await cache.match('./index.html')
          : null)
        || Response.error();
    }
  })());
});
