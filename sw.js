// Scratcher service worker: works offline after the first visit.
// Bump VERSION when you ship changes so installed apps refresh their cache.
const VERSION = 'scratcher-v1';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'img/logo.webp', 'img/wordmark.webp',
  'img/dj1.webp', 'img/dj2.webp', 'img/dj3.webp', 'img/dj4.webp',
  'img/dj5.webp', 'img/dj6.webp', 'img/dj7.webp', 'img/dj8.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Pages: try the network first so updates show up, fall back to cache offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match('index.html'))
    );
    return;
  }
  // Everything else: cache first, then network.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
