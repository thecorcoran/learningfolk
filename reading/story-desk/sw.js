// Story Desk: works offline after the first visit. Bump the version when files change.
const CACHE = 'lf-storydesk-v2';
const FILES = ['./', './index.html', './app.js', './manifest.json', './icon.svg',
  '../../little-books/print.js', '../../little-books/vendor/pdf-lib.min.js', '../../little-books/vendor/fontkit.umd.min.js',
  '../../little-books/vendor/Andika-Regular.ttf', '../../little-books/vendor/Andika-Bold.ttf', '/family/family.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lf-storydesk') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
