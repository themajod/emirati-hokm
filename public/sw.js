/* Emirati Hokm v0.21.9 — offline cache */
const CACHE = 'eh-v0.21.9-90692a502f';
const FILES = ["./","js/lang.js?v=aed628e154","js/engine.js?v=b2ade561cb","js/art.js?v=5f776538a1","js/audio.js?v=12f5709073","js/ui.js?v=beaf216411","js/fx.js?v=e79dc62e54","js/app.js?v=fbd632bd96","config.js","css/hokm.css?v=7432162e7d","fonts/OFL.txt","fonts/readex-pro-arabic-wght-normal.woff2","fonts/readex-pro-latin-ext-wght-normal.woff2","fonts/readex-pro-latin-wght-normal.woff2","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","favicon.ico","apple-touch-icon.png","manifest.webmanifest","404.html"];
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
