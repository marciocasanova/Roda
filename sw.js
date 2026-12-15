/* Rede primeiro: sempre tenta a versão mais nova; usa o cache só sem internet.
   Segurança: a versão nova só assume se TODOS os arquivos baixaram; arquivo de estilo/código
   nunca recebe uma página HTML no lugar. */
const V = 'roda-v18';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/data.js', 'js/art.js', 'js/app.js',
  'fonts/Newsreader.woff2', 'fonts/Newsreader-italic.woff2', 'fonts/Inter.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(FILES.map((f) => fetch(f, { cache: 'reload' }).then((r) => {
    if (!r.ok) throw new Error('falhou ' + f);
    return c.put(f, r);
  })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(V).then((c) => c.put(req, copy)); return res; }
    throw new Error('status ' + res.status);
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => {
    if (r) return r;
    if (req.mode === 'navigate') return caches.match('index.html');
    return Response.error();
  })));
});
