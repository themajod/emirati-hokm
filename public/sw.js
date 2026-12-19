/* Emirati Hokm v0.20.1 — offline cache */
const CACHE = 'eh-v0.20.1-c7003de8d2';
const FILES = ["./","js/lang.js?v=82c4194f8e","js/engine.js?v=077f377cda","js/art.js?v=55c7aef716","js/audio.js?v=41ac407861","js/ui.js?v=c31c5022da","js/fx.js?v=8ca9133cb3","js/app.js?v=76da94285c","config.js","css/hokm.css?v=bd216b06f7","fonts/OFL.txt","fonts/readex-pro-arabic-wght-normal.woff2","fonts/readex-pro-latin-ext-wght-normal.woff2","fonts/readex-pro-latin-wght-normal.woff2","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","favicon.ico","apple-touch-icon.png","manifest.webmanifest","404.html"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* (v0.20) the network, but never for long: with a copy on the device, a connection that carries nothing (no signal, a
   Wi-Fi that wants its login page first) gives way to the copy after a moment instead of leaving the page blank */
let slowTill = 0;                                                         // (a dead connection just now: the next asks don't wait on it either)
const fresh = (r, key, opt) => caches.match(key).then(hit => new Promise(done => {
  let over = false;
  const give = x => { if (!over) { over = true; done(x); } };
  if (hit && ((self.navigator && self.navigator.onLine === false) || Date.now() < slowTill)) {
    fetch(r, opt).then(res => { if (res.ok) caches.open(CACHE).then(ca => ca.put(key, res)); }, () => { });      // (and freshen the copy, should the line come back)
    return give(hit);
  }
  const t = hit ? setTimeout(() => { slowTill = Date.now() + 20000; give(hit); }, SLOW_MS) : null;
  fetch(r, opt).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(key, c)); } clearTimeout(t); give(res.ok || !hit ? res : hit); },
    () => { clearTimeout(t); give(hit || Response.error()); });
}));
const SLOW_MS = 3500;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') >= 0) return;          // the game's server, the network library and anything from elsewhere go straight out
  if (u.pathname.endsWith('/config.js')) { e.respondWith(fresh(r, 'config.js', { cache: 'no-store' })); return; }      // the owner's settings: the newest copy when online
  if (r.mode === 'navigate') { e.respondWith(fresh(r, './')); return; }                                               // the page: fresh when online, the device's copy when not
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); } return res; })));   // exact address: a new build never mixes with an old one
});
