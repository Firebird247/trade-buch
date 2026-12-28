// Trade-Buch, Offline-Cache. Bei jeder neuen Version die Zahl in VERSION hochzählen.
// Andere Apps desselben GitHub-Kontos teilen sich die Adresse: nur eigene Caches (Präfix) löschen.
const PREFIX = 'trade-buch-';
const VERSION = PREFIX + 'v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './fonts/hanken-grotesk.woff2', './fonts/hanken-grotesk-ext.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const keep = (key, res) => {
  if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key, copy)); }
  return res;
};
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Seite: zuerst Netz (für Updates), offline aus dem Cache
    e.respondWith(fetch(req).then(r => keep('./index.html', r)).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => keep(req, r))));
});
