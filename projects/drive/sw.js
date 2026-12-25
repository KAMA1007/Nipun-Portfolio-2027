/* Offline support. Generated into dist/sw.js at build time (see config/swPlugin.ts). */
const VERSION = 'df1e8aca0e43';
const PREFIX = 'sl-drivemaster-';
const CACHE = PREFIX + VERSION;
const PRECACHE = [
  "/",
  "/assets/index-CEXpx5vM.css",
  "/assets/index-Ded1BsLX.js",
  "/assets/noto-sans-sinhala-sinhala-400-normal-B-I-Ey6b.woff2",
  "/assets/noto-sans-sinhala-sinhala-700-normal-DAhmXSVd.woff2",
  "/assets/noto-sans-tamil-tamil-400-normal-cIr4vgaa.woff2",
  "/assets/noto-sans-tamil-tamil-700-normal-bO3kIbVG.woff2",
  "/assets/web-BDGQ05ul.js",
  "/favicon.svg",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/index.html",
  "/manifest.webmanifest",
  "/robots.txt",
  "/theme-init.js"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network first (always fresh when online), cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((hit) => hit || caches.match('/'))),
    );
    return;
  }

  // Static assets: cache first (file names are content-hashed by the build).
  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
