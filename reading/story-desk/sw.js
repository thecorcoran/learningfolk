// Story Desk moved to /writing/story-desk/ (Nov 2026). This file replaces the offline worker that was
// registered at /reading/story-desk/: it removes that worker's old cache and then unregisters itself,
// so the old copy of Story Desk is never served again. Saved stories are not touched (they live in the
// lf-story-desk database, which the new address shares). The new Story Desk keeps its own cache.
const CACHE = 'lf-storydesk-v2'; // the cache the old worker kept here
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('lf-storydesk') && (k === CACHE || k === 'lf-storydesk-v1')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then(cs => cs.forEach(c => { try { c.navigate('/writing/story-desk/'); } catch (err) {} })));
});
