// Літопис світів — service worker: робота без інтернету.
// Щоб телефони підхопили нову версію, змінюй номер у VERSION.
const VERSION = 'litopys-v2';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/fonts.css',
  './fonts/forum-cyrillic-400-normal.woff2',
  './fonts/forum-latin-400-normal.woff2',
  './fonts/onest-cyrillic-400-normal.woff2',
  './fonts/onest-cyrillic-500-normal.woff2',
  './fonts/onest-cyrillic-600-normal.woff2',
  './fonts/onest-latin-400-normal.woff2',
  './fonts/onest-latin-500-normal.woff2',
  './fonts/onest-latin-600-normal.woff2'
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
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Сама сторінка: спершу мережа (щоб приходили оновлення), без інтернету — з кешу.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Файли застосунку: з кешу, а в фоні оновлюємо.
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req).then(hit => {
        const net = fetch(req)
          .then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
          .catch(() => hit);
        return hit || net;
      })
    )
  );
});
