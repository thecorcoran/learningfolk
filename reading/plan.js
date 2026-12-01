// Reading Folk's part of each child's day. Used by the shared Today page (/today/).
// Needs /family/family.js loaded first, and /little-books/book-data.js for load() and plan().
//   await LFReading.load(kid) -> ctx  (this week's little book, tonight's read-aloud content)
//   LFReading.plan(kid, day, ctx) -> [{ slot, key, who, mins, title, sub, url, cta }]   day: 0 = Sunday
(function () {
  'use strict';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // the little books, read when first needed (the tool list below works without them, e.g. on Our family)
  let BOOKS = null, ORDER = null;
  function books() {
    if (!BOOKS) { BOOKS = { 1: foundationsBooks, 2: learnToReadBooks, 3: blendsAndSegmentsBooks, 4: advancedPhonicsBooks, 5: tier5Books }; ORDER = { 4: shelfOrder.advancedPhonicsBooks }; }
    return BOOKS;
  }
  const bookKeys = st => (ORDER[st] || Object.keys(books()[st])).filter(k => BOOKS[st][k]);
  let RTM = null;

  function idbAll(name, store) {
    return new Promise(res => {
      let fresh = false; const r = indexedDB.open(name);
      r.onupgradeneeded = () => { fresh = true; };
      r.onerror = () => res([]);
      r.onsuccess = () => { const db = r.result; if (fresh || !db.objectStoreNames.contains(store)) { db.close(); if (fresh) indexedDB.deleteDatabase(name); return res([]); }
        const g = db.transaction(store).objectStore(store).getAll(); g.onsuccess = () => { db.close(); res(g.result || []); }; g.onerror = () => { db.close(); res([]); }; };
    });
  }
  const json = (st, k) => { try { return JSON.parse(st.getItem(k) || 'null'); } catch (e) { return null; } };
  function mondayOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  const weekNo = d => Math.floor(mondayOf(d).getTime() / (7 * 864e5));

  // this week's little book: the first in the stage (in order) not yet read three times in Read It Again
  async function weekBook(kid, st) {
    books();
    if (st === 1) {
      const ss = json(LFFamily.storage(kid.id), 'learningfolk.soundstudio.v1');
      const g = Math.min(6, Math.max(1, (ss && ss.unlockedGroup) || 1));
      return { key: 'letters_group' + g, book: BOOKS[1]['letters_group' + g], reads: 0 };
    }
    const first = LFFamily.first();
    const takes = (await idbAll('learningfolk-readitagain', 'takes')).filter(t => t.child === kid.id || (!t.child && first && first.id === kid.id));
    const n = {}; takes.forEach(t => { n[t.id] = (n[t.id] || 0) + 1; });
    const keys = bookKeys(st);
    const key = keys.find(k => (n[k] || 0) < 3) || keys[weekNo(new Date()) % keys.length];
    return { key, book: BOOKS[st][key], reads: n[key] || 0 };
  }

  // tonight's read-aloud, from the child's own Read to Me week
  function readAloud(kid, dayName) {
    if (!RTM) return null;
    const st = Math.min(5, kid.stage);
    const s = json(LFFamily.storage(kid.id), 'learningfolk.readtome.v1') || {};
    const o = RTM.order[st]; if (!o) return null;
    const w = (s.week && s.week[st]) || 0;
    const plan = [['Monday', 'fable', 0], ['Tuesday', 'tale', 0], ['Wednesday', 'tale', 1], ['Thursday', 'tale', 2], ['Friday', 'fable', 1]];
    const d = plan.find(p => p[0] === dayName);
    if (!d) {
      if (dayName === 'Saturday') { const poem = o.poem[new Date().getMonth() % o.poem.length]; return { id: poem, part: 0, title: 'This month\'s poem: ' + RTM.pieces[poem].title, sub: 'Say it together. It is the same poem all month.' }; }
      return null;
    }
    if (d[1] === 'fable') { const id = o.fable[(2 * w + d[2]) % o.fable.length]; return { id, part: 0, title: RTM.pieces[id].title, sub: 'A fable. Then they tell it back.' }; }
    const id = o.tale[w % o.tale.length]; const parts = RTM.pieces[id].parts.length;
    return { id, part: d[2] < parts ? d[2] : 0, title: RTM.pieces[id].title + (parts > 1 ? (d[2] < parts ? ', part ' + (d[2] + 1) : ', all of it again') : ''), sub: 'A fairy tale. Then they tell it back.' };
  }

  // Word Castle teaches Fry's 1,000 words (998 in its pack); a word is learned once it reaches box 4, as on the Bookshelf
  const FRY_WORDS = 998;
  function castle(kid) {
    const wc = json(LFFamily.storage(kid.id), 'word-castle:state');
    const learned = wc && wc.items ? Object.keys(wc.items).filter(k => /^fry:/.test(k) && wc.items[k].box >= 4).length : 0;
    return { learned, done: learned >= FRY_WORDS };
  }

  async function load(kid) {
    if (!RTM) { try { RTM = await (await fetch('/reading/read-to-me/content.json')).json(); } catch (e) { RTM = null; } }
    return { book: await weekBook(kid, Math.min(5, kid.stage)), castle: castle(kid) };
  }

  // the outline for one child on one day
  function plan(kid, day, ctx) {
    const st = kid.stage, dn = DAYS[day], items = [], book = ctx.book;
    const add = (slot, key, who, mins, title, sub, url, cta) => items.push({ slot, key, who, mins, title, sub, url, cta });
    const weekday = day >= 1 && day <= 5;
    const bookUrl = '/little-books/?stage=' + Math.min(5, st) + '&book=' + encodeURIComponent(book.key) + '&from=reading';
    if (day === 0) return items; // Sunday: rest
    // a high schooler in Writing Folk (writing stage 10+) reads through their track (Great Books, or the family's own), not here
    if (st >= 6 && window.LFFamily && LFFamily.uses(kid, 'writing') && (kid.wstage || 6) >= 10) return items;
    if (st <= 5 && weekday) add('morning', 'ss', 'alone', 5, 'Sound Studio', "Today's lesson. It ends by itself.", '/reading/sound-studio/', 'Open');
    if (st === 1 && weekday) add('afternoon', 'book', 'together', 5, 'Little book: ' + book.book.Cover, 'You say each sound, they say it back and draw.', bookUrl, 'Open');
    if (st >= 2 && st <= 5) {
      if (day === 1) add('afternoon', 'book', 'together', 5, "This week's little book: " + book.book.Cover, 'Print it, fold it, and read it together. They draw a picture on each page.', bookUrl, 'Print');
      // three recorded readings a week (Tuesday, Wednesday, Friday), so the little book moves on each Monday
      if (day === 4) add('afternoon', 'book', 'together', 5, 'Read ' + book.book.Cover + ' again', 'They read; you sit beside them.', bookUrl, 'Open');
      if (day === 2 || day === 3 || day === 5) add('afternoon', 'ria', 'together', 5, 'Read It Again: ' + book.book.Cover, day === 2 ? 'Record the first reading of the week.' : day === 3 ? 'Record it again.' : 'Record the third reading, then listen to how much smoother it is.', '/reading/read-it-again/', 'Record');
    }
    if (st === 6 && weekday) add('afternoon', 'real', 'together', 15, 'A real book', 'They read aloud to you for fifteen minutes, from a library book of their choosing.', '/reading/real-books/', 'Ideas');
    if (st <= 2 && weekday) add('anytime', 'games', 'together', 2, 'Sound Games', 'Listening only, no letters. The car, the table, the walk.', '/reading/sound-games/', 'Open');
    // Handwriting Sheets and Story Desk belong to Writing Folk now; Reading Folk shows them only for a child not doing Writing Folk
    const writes = window.LFFamily && LFFamily.uses(kid, 'writing');
    if (!writes && st <= 2 && (day === 2 || day === 4)) add('afternoon', 'hand', 'together', 5, 'Handwriting', 'Write each letter while saying its sound.', '/writing/handwriting/', 'Print');
    // Word Castle until Fry's 1,000 words are learned; after that, spelling grows through copying and dictation in Writing Folk
    const castleOn = !(ctx.castle && ctx.castle.done);
    if (castleOn && st >= 2 && st <= 5 && (day === 2 || day === 4)) add('morning', 'wc', 'alone', 5, 'Word Castle', 'Spelling practice.', '/reading/word-castle/', 'Open');
    if (castleOn && st === 6 && (day === 1 || day === 3 || day === 5)) add('morning', 'wc', 'alone', 5, 'Word Castle', ctx.castle && ctx.castle.learned ? `Spelling practice: ${ctx.castle.learned} of the 1,000 words learned.` : 'Spelling practice.', '/reading/word-castle/', 'Open');
    if (!writes && ((st <= 5 && (day === 3 || day === 6)) || (st === 6 && (day === 2 || day === 4)))) add('afternoon', 'desk', st === 1 ? 'together' : 'alone', 10,
      'Story Desk', st === 1 ? 'Draw a picture and tell the story.' : st === 2 ? 'Draw a picture and put words on it.' : 'Make a story board: beginning, middle and end.', '/writing/story-desk/', 'Open');
    // Story Cave is for stages 2-5; it leaves Today once a child is a Reader (it stays on the shelf for a child who loves it)
    if (st >= 2 && st <= 5 && day === 5) add('afternoon', 'cave', 'alone', 10, 'Story Cave', 'A reading adventure.', '/reading/story-cave/', 'Open');
    const ra = readAloud(kid, dn);
    // a Reader in Writing Folk has their own poem of the month there, so Saturday's stage 5 poem would be a second one
    if (ra && !(day === 6 && st >= 6 && writes)) add('evening', 'rtm', 'together', 10, 'Read to Me: ' + ra.title, ra.sub || 'Read it aloud, a little at a time.', '/reading/read-to-me/#/read/' + ra.id + '/' + ra.part, 'Read');
    return items;
  }

  // what to show under the day, for a grown-up
  function note(kid) {
    const n = String(kid.name).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    if (kid.stage >= 6 && window.LFFamily && LFFamily.uses(kid, 'writing') && (kid.wstage || 6) >= 10) return `<b>Reading:</b> ${n} reads through their high school track in Writing Folk.`;
    return kid.stage <= 5
      ? `<b>Reading: when ${n} seems ready to move on</b>, take the three-minute <a href="/reading/check/">Stage Check</a> together. If it says ready, move them up in <a href="/family/">Our family</a>, and the outline changes with them.`
      : `<b>Reading: ${n} is a Reader.</b> Phonics practice is done; now it is books, stories and writing. <a href="/reading/real-books/">Good first real books</a>. Word Castle stays until the 1,000 most common words are learned; then it leaves the day.`;
  }

  // the tools a family can leave out, or pick on their own ("just some tools"); key = the plan item's key
  const TOOLS = [
    { key: 'ss', name: 'Sound Studio', what: 'on their own, a screen, 5 min on weekdays' },
    { key: 'book', name: 'Little books', what: 'together, printed' },
    { key: 'ria', name: 'Read It Again', what: 'together, recorded, three times a week' },
    { key: 'rtm', name: 'Read to Me', what: 'together, read aloud each evening' },
    { key: 'games', name: 'Sound Games', what: 'together, no screen, stages 1–2' },
    { key: 'hand', name: 'Handwriting Sheets', what: 'together, printed, stages 1–2 (with Writing Folk when it is on)' },
    { key: 'wc', name: 'Word Castle', what: 'on their own, a screen, spelling Fry\'s 1,000 words, until they are learned' },
    { key: 'desk', name: 'Story Desk', what: 'drawing and writing stories, a screen (with Writing Folk when it is on)' },
    { key: 'cave', name: 'Story Cave', what: 'on their own, a screen, reading adventures, stages 2–5' },
    { key: 'real', name: 'A real book', what: 'together, for Readers' }
  ];

  window.LFReading = { load, plan, note, readAloud, TOOLS };
})();
