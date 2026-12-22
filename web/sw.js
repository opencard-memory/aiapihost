/* OpenCard OpenCard AI Studio Service Worker — offline shell for PWA install */
const VER = 'v1';
const CACHE = 'oc-aistudio-pwa-' + VER;
const CORE = ['/', '/oc-ai.css?v=20261222a', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf('oc-aistudio-pwa-') === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (event) => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // API and OAuth responses are never cached.
  if (url.pathname.indexOf('/api/') === 0 || url.pathname.indexOf('/oauth/') === 0) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/', copy)).catch(() => {}); return res; }).catch(() => caches.match('/').then((r) => r || caches.match(req))));
    return;
  }
  event.respondWith(caches.match(req).then((cached) => {
    const network = fetch(req).then((res) => { if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); } return res; }).catch(() => cached);
    return cached || network;
  }));
});
