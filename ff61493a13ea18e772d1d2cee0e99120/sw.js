const root = self.registration.scope;
const store = 'genesis-' + root + '-v1.6';
const pages = ['./', 'manifest.json', 'icon.png'].map(p => new URL(p, root).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(store);
    const resp = await fetch(root + '?genesis=1.6', {cache:'reload'});
    if (!resp.ok || !(await resp.clone().text()).includes('name="genesis-version" content="1.6"')) {
      throw new Error('Pending website update');
    }
    await cache.addAll(pages.slice(1).map(url => new Request(url, {cache:'reload'})));
    await cache.put(root, resp);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  await caches.delete('genesis-' + root + '-v1');
  await caches.delete('genesis-' + root + '-v1.1');
  await caches.delete('genesis-' + root + '-v1.2');
  await caches.delete('genesis-' + root + '-v1.3');
  await caches.delete('genesis-' + root + '-v1.4');
  await caches.delete('genesis-' + root + '-v1.5');
})()));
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
