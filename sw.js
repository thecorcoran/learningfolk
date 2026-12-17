// Learning Folk house worker: keeps the pages and tools that have no worker of their own working
// without the internet. Tools with their own worker (Sound Studio, Word Castle, Story Desk, Read to Me,
// Fact Garden, On The Frig) are looked after by theirs; a narrower scope always wins.
// Network first, so updates arrive whenever you're online; the saved copy is used when you're not.
const CACHE = 'lf-house-v21';
const FILES = [
  '/', '/games/', '/games/mindgarden/', '/games/mindgarden/mg.css', '/games/mindgarden/mg.js', '/games/mindgarden/balance/', '/games/mindgarden/balance/balance.js', '/games/mindgarden/lanterns/', '/games/mindgarden/lanterns/lanterns.js', '/games/mindgarden/machines/', '/games/mindgarden/machines/machines.js', '/games/mindgarden/waterworks/', '/games/mindgarden/waterworks/waterworks.js', '/games/mindgarden/seedcount/', '/games/mindgarden/seedcount/seedcount.js', '/games/mindgarden/desk/', '/games/mindgarden/desk/desk.js', '/games/mindgarden/lookout/', '/games/mindgarden/lookout/lookout.js', '/games/mindgarden/homestead/', '/games/mindgarden/homestead/homestead.js', '/games/paul-bunyan/', '/games/fort-ross/', '/games/south-sound/', '/games/img/story-cave.jpg', '/games/img/south-sound.jpg', '/games/img/paul-bunyan.jpg', '/games/img/fort-ross.jpg', '/games/south-sound/game.js', '/games/south-sound/hazards.js', '/games/south-sound/items.js', '/games/south-sound/parser.js', '/games/south-sound/style.css', '/games/south-sound/world_alaska.js', '/games/south-sound/world_canada.js', '/games/south-sound/world_central.js', '/games/south-sound/world_hood.js', '/games/south-sound/world_north.js', '/games/south-sound/world_south.js', '/games/south-sound/world_strait.js', '/img/logo-240.png', '/img/logo-720.png', '/principles/', '/kids/', '/parents/', '/home/', '/tools/', '/today/', '/contact/', '/reading/plan.js', '/writing/plan.js', '/number/plan.js',
  '/writing/', '/writing/try/', '/writing/everything/', '/writing/wf.css', '/writing/handwriting/', '/writing/table/', '/writing/table/lessons.json', '/writing/copybook/', '/writing/great-books/', '/writing/books/', '/writing/great-books/weeks.json', '/writing/dictation/', '/writing/letters/',
  '/writing/poems/', '/writing/poems/poems.json', '/writing/november/', '/writing/bindery/', '/writing/paper-shelf/', '/reading/story-desk/', '/number/', '/number/try/', '/number/try/img/fact-garden.png', '/number/everything/', '/number/table/', '/number/table/lessons.json', '/number/games/', '/reading/', '/reading/start/', '/reading/today/', '/reading/everything/', '/reading/try/',
  '/reading/try/img/sound-studio.png', '/reading/try/img/little-book.png', '/reading/try/img/read-to-me.png', '/family/', '/family/shelf/', '/family/family.js', '/family/apps.js',
  '/little-books/', '/little-books/lf.css', '/little-books/library.js', '/little-books/book-data.js', '/little-books/notes.js',
  '/little-books/print.js', '/little-books/icon.svg', '/little-books/editor.html', '/little-books/editor.js', '/little-books/style.css',
  '/little-books/script.js', '/little-books/tracker.html',
  '/little-books/vendor/pdf-lib.min.js', '/little-books/vendor/fontkit.umd.min.js',
  '/little-books/vendor/Andika-Regular.ttf', '/little-books/vendor/Andika-Bold.ttf',
  '/reading/story-cave/', '/reading/story-cave/stories.js', '/reading/story-cave/reader2.js', '/reading/story-cave/early.js','/reading/story-cave/reader3.js', '/reading/read-it-again/', '/reading/read-it-again/books.json',
  '/reading/sound-games/', '/reading/sound-games/games.json', '/reading/check/', '/reading/check/checks.json',
  '/reading/real-books/', '/reading/read-to-me/content.json', '/reading/read-to-me/icon.svg'
];
self.addEventListener('install', e => {
  // add one by one, so a single missing file never stops the rest from being saved
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lf-house') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.startsWith('/move/')) return; // the move page always talks to the network
  e.respondWith(fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match(req, { ignoreSearch: true }) : undefined))
    .then(hit => hit || new Response('Offline, and this page has not been saved on this device yet.', { status: 503, headers: { 'Content-Type': 'text/plain' } }))));
});
