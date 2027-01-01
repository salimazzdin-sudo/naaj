const CACHE = 'raee-complete-v6-inra-eu20';
const CACHE_PREFIX = 'raee-';
const CORE_FILES = ['./', './index.html'];
const OPTIONAL_FILES = ['./manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // ملفات التطبيق الأساسية مطلوبة لنجاح التثبيت؛ الملفات الاختيارية لا توقفه.
    await cache.addAll(CORE_FILES);
    await Promise.allSettled(OPTIONAL_FILES.map(file => cache.add(file)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isHTML = request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (isHTML) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request, {cacheName: CACHE, ignoreSearch: true});
        if (cached) return cached;
        const home = await caches.match('./index.html', {cacheName: CACHE});
        if (home) return home;
        throw error;
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request, {cacheName: CACHE, ignoreSearch: true});
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
