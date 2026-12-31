const CACHE = 'raee-complete-v6-inra-eu14';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// تثبيت: فتح الكاش وإضافة الملفات
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES).catch(err => {
        // إذا فشل أحد الملفات (مثل الأيقونات المفقودة)، سجل الخطأ لكن لا توقف التثبيت
        console.warn('SW: بعض الملفات لم تُخزن مؤقتاً', err);
      }))
      .then(() => self.skipWaiting())
  );
});

// تفعيل: حذف الكاشات القديمة
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(
        ks.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// جلب: استراتيجية ذكية
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);
  const isHTML = url.pathname.endsWith('/') || url.pathname.endsWith('.html');

  if (isHTML) {
    // Network First لملفات HTML: حاول الشبكة أولاً، ثم الكاش
    e.respondWith(
      fetch(e.request)
        .then(r => {
          if (r.ok) {
            const cp = r.clone();
            caches.open(CACHE).then(x => x.put(e.request, cp));
          }
          return r;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true })
          .then(c => c || caches.match('./index.html'))
        )
    );
    return;
  }

  // Cache First لبقية الملفات (CSS, JS, صور, ...)
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true })
      .then(c => {
        if (c) return c;
        return fetch(e.request).then(r => {
          if (r.ok) {
            const cp = r.clone();
            caches.open(CACHE).then(x => x.put(e.request, cp));
          }
          return r;
        });
      })
      .catch(() => caches.match('./index.html'))
  );
});
