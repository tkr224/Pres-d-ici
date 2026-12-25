// Cache : l'app s'ouvre même sans réseau
const CACHE = 'presdici-v3';
const COQUILLE = ['/', '/accueil/', '/bienvenue/', '/connexion/', '/profil/', '/recherche/', '/manifest.webmanifest', '/icons/icon-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(COQUILLE).catch(() => {}))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request; const u = new URL(req.url);
  if (req.method !== 'GET') return;
  const statique = u.origin === location.origin && (u.pathname.startsWith('/_next/static/') || u.pathname.startsWith('/img/') || u.pathname.startsWith('/icons/'));
  const photo = /supabase\.co\/storage\/v1\/object\/public\//.test(req.url) && /\.(jpe?g|png|webp)$/i.test(u.pathname);
  // fichiers qui ne changent pas + photos : d'abord le cache
  if (statique || photo) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // pages : d'abord le réseau, sinon la copie
  e.respondWith(fetch(req).then((res) => { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return res; })
    .catch(() => caches.match(req).then((r) => r || caches.match(req.url.split('?')[0]) || caches.match('/accueil/') || caches.match('/'))));
});
