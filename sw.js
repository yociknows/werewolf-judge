// 改版時把版本號 +1，舊快取會自動清除
const CACHE = 'werewolf-judge-v19';
const CARDS = ['01','02','03','04','05','06','07','08','09','10','11','12','back'].flatMap(n => [`./cards/${n}.webp`, `./cards/${n}s.webp`]);
const FILES = ['./', './manifest.json', ...CARDS]; // index.html 以 ./ 快取，避開部分主機的轉址

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('werewolf-judge-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 快取優先：沒有網路也能開啟
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true })
        || (req.mode === 'navigate' ? await c.match('./') : null);
      return hit || fetch(req);
    })
  );
});
