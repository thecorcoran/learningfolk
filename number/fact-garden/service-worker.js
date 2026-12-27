// Network first, so updates (and the shared /family/family.js) arrive whenever the device is online;
// the saved copy is used when it is not. Clears only its own caches, since every tool shares one address.
const CACHE_NAME = 'lf-fact-garden-v10';

const ASSETS = [
  './',
  '/family/family.js',
  './index.html',
  './styles.css',
  './app.js',
  './engine.js',
  './facts.js',
  './strategies.js',
  './storage.js',
  './audio.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('lf-fact-garden') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then((response) => {
      if (response && response.ok && response.type === 'basic') {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
      }
      return response;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      .then((hit) => hit || new Response('Offline, and this has not been saved on this device yet.', { status: 503, headers: { 'Content-Type': 'text/plain' } })))
  );
});
