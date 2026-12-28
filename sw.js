// Hors ligne : réponse immédiate depuis le cache, mise à jour en arrière-plan.
const CACHE = 'muscu2027-2f341bfc1c';
const ASSETS = ['./manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
// L'installation n'aboutit que si GitHub sert bien cette version : jamais de mélange ancien/nouveau.
self.addEventListener('install', (e) => { e.waitUntil((async () => {
  const res = await fetch('./index.html?v=2f341bfc1c', { cache: 'reload' }); const html = await res.text();
  if (!html.includes('build:2f341bfc1c')) throw new Error('version pas encore en ligne');
  const c = await caches.open(CACHE); const page = () => new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  await c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })));
  await c.put('./index.html', page()); await c.put('./', page()); await self.skipWaiting();
})()); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('muscu2027-') && x !== CACHE && x !== 'muscu2027-ext').map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname)) {
    e.respondWith(caches.open('muscu2027-ext').then(async (c) => {
      const hit = await c.match(r);
      const net = fetch(r).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (u.origin !== self.location.origin) return;
  const key = r.mode === 'navigate' ? './index.html' : r;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(key, { ignoreSearch: true });
    return hit || fetch(r);
  }));
});
