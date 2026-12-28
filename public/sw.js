/* Emirati Hokm v0.37 — offline cache */
const CACHE = 'eh-v0.37-ede8d181c4';
const MUSIC = ["music/behind-the-curtain.mp3?v=506f8cce2f","music/caravan-road.mp3?v=85c5bee6b3","music/evening-in-cairo.mp3?v=8db04a7e6f","music/falcons-flight.mp3?v=a298a94cf6","music/gulf-shore.mp3?v=c49ea51b8f","music/kites-over-the-creek.mp3?v=3cd5806974","music/lanterns-at-dusk.mp3?v=9401b0c481","music/last-trick.mp3?v=54c2fcd6c6","music/moonlit-alley.mp3?v=7240c1ca06","music/morning-in-the-levant.mp3?v=4bc0e77b30","music/oud-by-night.mp3?v=e083e2cd76","music/over-the-dunes.mp3?v=806baee92e","music/pearl-divers.mp3?v=aa8dd43446","music/rain-in-the-courtyard.mp3?v=8aab47f168","music/samai.mp3?v=8e5f71d8e5","music/soft-footsteps.mp3?v=eedf10a65f","music/souq-morning.mp3?v=bda9919956","music/stars-over-liwa.mp3?v=78b91c391c","music/sweet-tea.mp3?v=4e71eab5a8","music/the-juggler.mp3?v=35f9449a3b","music/the-majlis-gathers.mp3?v=f9896debbd"];                     // (the music: kept once it was heard, in a store of its own that outlives an update)
const FILES = ["./","data/emoji.json?v=3df292c09d","js/ar.js?v=826e52d6bb","js/lang.js?v=63ed4d6e0b","js/engine.js?v=fce9726a35","js/art.js?v=0105a60053","js/wear.js?v=82a685be45","js/audio.js?v=179b307508","js/ui.js?v=7a23cb9539","js/fx.js?v=522e3c9aeb","js/app.js?v=fcfbb61a40","config.js","css/hokm.css?v=7d20ac502c","fonts/hokm-signs.woff2","fonts/readex-pro-arabic-wght-normal.woff2","fonts/readex-pro-latin-ext-wght-normal.woff2","fonts/readex-pro-latin-wght-normal.woff2","icons/icon.svg","icons/icon-192.png","icons/badge.png","favicon.ico","manifest.webmanifest"];
const PAGE = '4341f7fed3';
/* (v0.28) a file is kept only if it is the very one this version was built with (its address carries the first letters of
   its SHA-256): while a deploy is still spreading, an older file under a new address is refused — the whole install then
   fails, the version before stays in charge, and the browser tries again later. (v0.35.1: the page itself too: it names every script it asks for) */
const right = async (url, res) => { const v = url === './' ? [0, PAGE] : /[?&]v=([0-9a-f]{10})/.exec(url); if (!v || !self.crypto || !crypto.subtle) return true; const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer())); return [...d.slice(0, 5)].map(x => x.toString(16).padStart(2, '0')).join('') === v[1]; };
const whole = async res => { const t = await res.clone().text(); return FILES.every(f => !/^(js|css)\//.test(f) || t.includes(f)); };
/* (v0.35.1) nothing is fetched that this device has already: what the version before kept and did not change, and what the page has only just
   loaded itself. (Until then the first visit had nearly everything come twice, and every update all of it, the unchanged files too.) Taken
   from there only where it can be told that it is the right one; the few files without a mark are asked for, and come only if they changed */
const take = async f => {
  const marked = /[?&]v=/.test(f), page = f === './';
  if (marked) { const had = await caches.match(f).catch(() => null); if (had && await right(f, had)) return had; }
  if (marked || page) { const res = await fetch(new Request(f, { cache: 'force-cache' })); if (res.ok && await right(f, res)) return res; }
  const res = await fetch(new Request(f, { cache: marked || page ? 'reload' : 'no-cache' }));
  if (res.ok && await (page ? whole(res) : right(f, res))) return res;
  throw new Error('not this version: ' + f);
};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(async f => c.put(f, await take(f))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('eh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => caches.open('ehmusic')).then(c => c.keys().then(rs => Promise.all(rs.filter(r => !MUSIC.some(m => r.url.endsWith('/' + m))).map(r => c.delete(r))))).catch(() => { }).then(() => self.clients.claim())); });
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
/* (v0.32) what belongs to the game: the page itself (with or without an invite's code), and its own files */
const HERE = new URL('./', location.href).pathname;
const own = p => p.startsWith(HERE) && /^(|index\.html|config\.js|manifest\.webmanifest|favicon\.ico|apple-touch-icon\.png|(js|css|icons|fonts|music|data)\/.*)$/.test(p.slice(HERE.length));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') >= 0) return;          // the game's server, the network library and anything from elsewhere go straight out
  if (!own(u.pathname)) return;                                                                                        // (v0.32: any other page at this address is not the game's: the browser fetches it as if this file weren't there)
  if (u.pathname.endsWith('/config.js')) { e.respondWith(fresh(r, 'config.js', { cache: 'no-store' })); return; }      // the owner's settings: the newest copy when online
  if (r.mode === 'navigate') { e.respondWith(fresh(r, './')); return; }                                               // the page: fresh when online, the device's copy when not
  if (/\.mp3$/.test(u.pathname)) { e.respondWith(caches.open('ehmusic').then(ca => ca.match(r).then(hit => hit || fetch(r).then(res => { if (res.status === 200) { const c = res.clone(); right(r.url, res).then(ok => { if (ok) ca.put(r, c); }).catch(() => { }); } return res; })))); return; }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); right(r.url, res).then(ok => { if (ok) caches.open(CACHE).then(ca => ca.put(r, c)); }, () => { }); } return res; })));   // exact address: a new build never mixes with an old one
});
/* (v0.27) notices from the game's server, shown while no page of the game is on the screen: an invite, your turn, a
   friend's request or message, a friend's new table, a season's end. A tap brings the game to the front (or opens
   it), where that notice leads. Every push is shown: a browser takes a device's permission away from a site whose
   pushes show nothing — whether one is sent at all is decided by the server, which knows if a page is on screen. */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const rtl = d.lang === 'ar';
  e.waitUntil(self.registration.showNotification(d.title || (rtl ? 'الحكم الإماراتي' : 'Emirati Hokm'), {
    body: d.body || '', tag: d.tag || d.k || 'eh', renotify: true, icon: 'icons/icon-192.png', badge: 'icons/badge.png',
    dir: rtl ? 'rtl' : 'ltr', lang: rtl ? 'ar' : 'en', data: { url: d.url || './', k: d.k || '', code: d.code || '', from: d.from || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const D = e.notification.data || {}, url = new URL(D.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => own(new URL(x.url).pathname));
    if (c && c.focus) return c.focus().then(w => { try { (w || c).postMessage({ t: 'pushOpen', k: D.k, code: D.code, from: D.from }); } catch (x) { } }).catch(() => self.clients.openWindow && self.clients.openWindow(url));
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
