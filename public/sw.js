// Newest version when online, saved copy when not.
const CACHE = 'little-pond';
const FILES = ['./', 'engine.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'font.woff2', ...['splash', 'plop', 'drop', 'bird0', 'bird1', 'bird2', 'frog', 'crickets', 'meow0', 'meow1'].map(n => `snd/${n}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.status === 200) await cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await cache.match('./')) || Response.error();
    }
  })());
});
