const CACHE = 'ptcg-vault-v13';
const TAILWIND = 'https://cdn.tailwindcss.com/';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']);
    await c.put(TAILWIND, await fetch(TAILWIND, { mode: 'no-cors' }));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ptcg-vault-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first, cache when offline
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const ours = url.origin === location.origin || url.href.startsWith(TAILWIND) || url.host === 'assets.tcgdex.net';
  if (e.request.method !== 'GET' || !ours) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request)));
});
