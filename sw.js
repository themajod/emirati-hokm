/* Emirati Hokm v0.8 — offline cache */
const CACHE = 'eh-v0.8-25c87abb54';
const FILES = ["./","js/engine.js?v=e9ac855f92","js/art.js?v=183afb0816","js/audio.js?v=baeb1ada1b","js/ui.js?v=bba5f7d03e","js/fx.js?v=b16ae8efce","js/app.js?v=f0f48fb8f8","css/hokm.css?v=409baf238e","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // the network library and anything else from elsewhere goes straight out
  if (r.mode === 'navigate') {                                            // the page: fresh when online, cached when not
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put('./', c)); return res; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); } return res; })));   // exact address: a new build never mixes with an old one
});
