/* Emirati Hokm v0.18.1 — offline cache */
const CACHE = 'eh-v0.18.1-2e3e8ea2be';
const FILES = ["./","js/lang.js?v=03702ee207","js/engine.js?v=7e8f635b29","js/art.js?v=2b44d6a477","js/audio.js?v=41ac407861","js/ui.js?v=9356537640","js/fx.js?v=ca2fc6d2b5","js/app.js?v=971a9f32f5","config.js","css/hokm.css?v=07f824ddbc","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') >= 0) return;          // the game's server, the network library and anything from elsewhere go straight out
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
