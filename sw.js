/* Emirati Hokm v0.10 — offline cache */
const CACHE = 'eh-v0.10-f3b7159dff';
const FILES = ["./","js/engine.js?v=2586ced194","js/art.js?v=a6c21bc704","js/audio.js?v=aaf3066f51","js/ui.js?v=1187e08902","js/fx.js?v=f4d5a66f16","js/app.js?v=a54a6e153b","config.js","css/hokm.css?v=75f06b42fd","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // the network library and anything else from elsewhere goes straight out
  if (u.pathname.endsWith('/config.js')) {                               // the owner's settings: always the newest copy when online
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put('config.js', c)); } return res; }).catch(() => caches.match('config.js')));
    return;
  }
  if (r.mode === 'navigate') {                                            // the page: fresh when online, cached when not
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put('./', c)); return res; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); } return res; })));   // exact address: a new build never mixes with an old one
});
