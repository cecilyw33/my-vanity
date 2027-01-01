'use strict';
// Keeps a copy of the app on the device so it opens with no connection.
// Change VERSION whenever any app file changes, so phones pick up the update. Change APP in app.js to match.
// Other apps can share this web address, so only ever touch caches with this prefix.
const PREFIX = 'glam-stash-';
const VERSION = PREFIX + 'v35';
const FILES = ['./', 'index.html', 'styles.css', 'catalog.js', 'palettes.js', 'app.js', 'manifest.webmanifest', 'logo.svg', 'logo-180.png', 'logo-192.png', 'logo-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    await c.match(e.request, { ignoreSearch: true })
    || (e.request.mode === 'navigate' && await c.match('index.html'))
    || fetch(e.request)));
});
