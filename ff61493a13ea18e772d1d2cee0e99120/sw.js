const root = self.registration.scope;
const store = 'genesis-' + root + '-v1';
const pages = ['./', 'manifest.json', 'icon.png'].map(p => new URL(p, root).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(store);
    await cache.addAll(pages.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = ''; url.hash = '';
  const key = url.href === root + 'index.html' ? root : url.href;
  if (!pages.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(store);
    const saved = await cache.match(key);
    if (saved) return saved;
    const fresh = await fetch(request);
    if (fresh.ok) await cache.put(key, fresh.clone());
    return fresh;
  })());
});
