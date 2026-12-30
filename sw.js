/* 有網路就拿最新版，3 秒內拿不到就用存在裝置上的版本 */
const C = 'dorm-e8852b44e1';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dorm-') && k != C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method != 'GET' || new URL(q.url).origin != location.origin || q.url.includes('version.txt')) return;
  const key = q.mode == 'navigate' ? './' : q;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key);
    const net = fetch(q, { cache: 'no-cache' }).then(async r => { if (r.ok && !r.redirected) await c.put(key, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then(r => r.ok ? r : old), new Promise(r => setTimeout(r, 3000, old))]).catch(() => old);
  })());
});
