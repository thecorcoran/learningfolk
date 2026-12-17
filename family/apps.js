// Every tool in the Learning Folk house, and what each one keeps on the family's device.
// One list, read by Our family ("Save everything to a file" / "Bring it back") and checked by the site tests
// (tests/run.py), which fail if a page keeps something that is not listed here, or a page is not covered offline.
//
//   path:    where the tool lives
//   program: 'reading', 'writing', 'number', or null for the house itself
//   worker:  true when the tool has its own offline worker; otherwise the house worker (/sw.js) keeps it offline
//   ls:      the start of every browser-storage key the tool writes (per-child copies add "@<childId>" to the end)
//   idb:     the browser databases (IndexedDB) the tool keeps, such as recordings and stories
//
// Adding a tool: add it here, and if it has no worker of its own, add its files to /sw.js.
// Name new keys "learningfolk.<tool>.v1" and new databases "learningfolk-<tool>" so they are easy to recognise.
(function () {
  'use strict';
  const APPS = [
    // the house
    { id: 'family', name: 'Our family and Today', path: '/family/', program: null, worker: false, ls: ['lf-family', 'lf-adopted:', 'lf-backup-saved', 'lf-today-done', 'learningfolk.stars.v1'], idb: [] },
    // Reading Folk
    { id: 'soundstudio', name: 'Sound Studio', path: '/reading/sound-studio/', program: 'reading', worker: true, ls: ['learningfolk.soundstudio.'], idb: ['learningfolk-soundstudio'] },
    { id: 'wordcastle', name: 'Word Castle', path: '/reading/word-castle/', program: 'reading', worker: true, ls: ['word-castle:'], idb: ['word-castle-audio'] },
    { id: 'storycave', name: 'Story Cave', path: '/reading/story-cave/', program: 'reading', worker: false, ls: ['sd.', 'lf-sc-covers'], idb: [] },
    { id: 'readtome', name: 'Read to Me', path: '/reading/read-to-me/', program: 'reading', worker: true, ls: ['learningfolk.readtome.'], idb: ['learningfolk-readtome'] },
    { id: 'readitagain', name: 'Read It Again', path: '/reading/read-it-again/', program: 'reading', worker: false, ls: ['learningfolk.readitagain.'], idb: ['learningfolk-readitagain'] },
    { id: 'soundgames', name: 'Sound Games', path: '/reading/sound-games/', program: 'reading', worker: false, ls: ['learningfolk.soundgames.'], idb: [] },
    { id: 'check', name: 'Stage Check', path: '/reading/check/', program: 'reading', worker: false, ls: ['learningfolk.check.'], idb: [] },
    { id: 'littlebooks', name: 'Little Books', path: '/little-books/', program: 'reading', worker: false, ls: ['lf-littlebooks-', 'minibook_og_tracker_state'], idb: [] },
    // Writing Folk (Story Desk moved here from /reading/story-desk/ in Nov 2026; its keys and database are unchanged)
    { id: 'storydesk', name: 'Story Desk', path: '/writing/story-desk/', program: 'writing', worker: true, ls: ['lf-sd-'], idb: ['lf-story-desk'] },
    { id: 'writingtable', name: 'Writing Table', path: '/writing/table/', program: 'writing', worker: false, ls: ['learningfolk.writingtable.'], idb: [] },
    { id: 'greatbooks', name: 'Great Books track', path: '/writing/great-books/', program: 'writing', worker: false, ls: ['learningfolk.greatbooks.'], idb: [] },
    { id: 'dictation', name: 'Dictation', path: '/writing/dictation/', program: 'writing', worker: false, ls: ['learningfolk.dictation.'], idb: [] },
    { id: 'letterbox', name: 'Letter Box', path: '/writing/letters/', program: 'writing', worker: false, ls: ['learningfolk.letterbox.'], idb: [] },
    { id: 'poems', name: 'Poem of the Month', path: '/writing/poems/', program: 'writing', worker: false, ls: ['learningfolk.poems.'], idb: [] },
    { id: 'november', name: 'November', path: '/writing/november/', program: 'writing', worker: false, ls: ['learningfolk.november.'], idb: [] },
    { id: 'papershelf', name: 'Paper Shelf', path: '/writing/paper-shelf/', program: 'writing', worker: false, ls: [], idb: ['learningfolk-papershelf'] },
    // Number Folk
    { id: 'numbertable', name: 'Number Table', path: '/number/table/', program: 'number', worker: false, ls: ['learningfolk.numbertable.'], idb: [] },
    { id: 'numbergames', name: 'Number Games', path: '/number/games/', program: 'number', worker: false, ls: ['learningfolk.numbergames.'], idb: [] },
    { id: 'factgarden', name: 'Fact Garden', path: '/number/fact-garden/', program: 'number', worker: true, ls: ['factGarden_'], idb: [] },
    // Games (moved here from thecorcoran.github.io in Dec 2026; the original repos stay on GitHub)
    { id: 'paulbunyan', name: 'Paul Bunyan: Timber Country', path: '/games/paul-bunyan/', program: null, worker: false, ls: ['learningfolk.paulbunyan.'], idb: [] },
    { id: 'fortross', name: 'Fort Ross: 1812', path: '/games/fort-ross/', program: null, worker: false, ls: [], idb: [] },
    { id: 'mindgarden', name: 'MindGarden', path: '/games/mindgarden/', program: null, worker: false, ls: ['learningfolk.mindgarden.'], idb: [] },
    { id: 'southsound', name: 'South Sound 1850', path: '/games/south-sound/', program: null, worker: false, ls: ['south_sound_1850_'], idb: [] },
    // On The Frig
    { id: 'onthefrig', name: 'On The Frig', path: '/week/', program: null, worker: true, ls: ['onthefrig_'], idb: [] }
  ];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  window.LFApps = {
    list: APPS,
    // does a browser-storage key belong to Learning Folk? (used to choose what goes in the family's file)
    keyRe: new RegExp('^(' + APPS.flatMap(a => a.ls).map(esc).join('|') + ')'),
    databases: APPS.flatMap(a => a.idb)
  };
})();
