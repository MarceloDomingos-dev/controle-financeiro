// Guarda só os arquivos do próprio app para abrir rápido e sem internet.
// Dados (Firebase) e o banco (Cloudflare/Pluggy) nunca passam por este cache.
const CACHE = 'fin-v63';
const SHELL = ['./', './index.html', './boot.js', './app.js', './config.js', './i18n-dict.js', './i18n.js', './manifest.webmanifest', './fonts/inter-latin.woff2', './icons/icon-192.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    // Só guarda respostas certinhas do próprio site (nada de erro 404/500 nem redirecionamento).
    if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
