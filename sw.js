/* 진경's AI 오피스 — 오프라인에서도 열리게 하는 서비스 워커 (network-first) */
const CACHE = 'ai-office-v1';
const SHELL = [
  './office.html',
  './manifest.json',
  './assets/office-bg.jpg',
  './assets/icon-office-192.png',
  './assets/icon-office-512.png',
  './assets/icon-office-180.png',
  './assets/penguins/pickle.png',
  './assets/penguins/money.png',
  './assets/penguins/career.png',
  './assets/penguins/tutor.png',
  './assets/penguins/trend.png',
  './assets/penguins/gonggong.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((hit) => hit || (req.mode === 'navigate' ? caches.match('./office.html') : undefined))
        .then((hit) => hit || Response.error()))
  );
});
