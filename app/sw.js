// Сайт открывается и без интернета. Сначала всегда берём свежую версию из сети, чтобы цены не устаревали.
const C = 'lilavadi-site-2';
const FILES = ['./', 'manifest.webmanifest', 'img/flower.png', 'img/word.png', 'img/icon-192.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('lilavadi-site-') && n !== C).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), root = self.registration.scope;
  if (e.request.method !== 'GET' || !u.href.startsWith(root)) return;
  const page = u.origin + u.pathname === root;      // сама страница, с любым ?l=…
  const key = page ? root : e.request;
  // no-cache: браузер сверяется с сервером, а не показывает копию десятиминутной давности
  e.respondWith((page ? fetch(u.href, {cache: 'no-cache'}) : fetch(e.request)).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy))); }
    return r;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
