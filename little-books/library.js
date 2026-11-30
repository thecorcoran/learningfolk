// Little Books library: one shelf at a time, opened on the stage you came from.
// Links: ?stage=1..5, and the old MiniBook ?category=… keys.
// Add &from=reading to show the "Back to the Reading Folk path" link.
(function () {
  const SHELVES = [
    { id: '1', n: 1, name: 'Letters and sounds', ex: 'm s a t · b c i f · n o h d …', books: foundationsBooks,
      about: 'Letter books you share. You say each sound, your child says it back and draws something that starts with it. The last two pages blend a first word.',
      week: 'This week: print the book for the letters Sound Studio is teaching now.', together: true },
    { id: '2', n: 2, name: 'First words', ex: 'cat, pig, sun, hen', books: learnToReadBooks,
      about: 'Short-vowel words, one vowel at a time. Your child reads; you sit beside them. They draw a picture on each page.',
      week: 'This week: print three or four, starting with the vowel your child is on.' },
    { id: '3', n: 3, name: 'Blends and digraphs', ex: 'ship, chat, frog, stop', books: blendsAndSegmentsBooks,
      about: 'One book for each Sound Studio lesson, in the same order, using only the patterns taught so far. Your child reads and draws; you sit beside them.',
      week: 'This week: print the book for today\'s Sound Studio lesson and the one before it.' },
    { id: '4', n: 4, name: 'Silent e, vowel teams, bossy r', ex: 'cake, rain, boat, star, coin', books: advancedPhonicsBooks, order: shelfOrder.advancedPhonicsBooks,
      about: 'One book per vowel pattern in Sound Studio\'s order, then review books. Your child reads and draws; you sit beside them.',
      week: 'This week: print the book for the pattern your child is learning, plus one review book.',
      split: k => /^lf_/.test(k) ? 'Review books' : 'Pattern books' },
    { id: '5', n: 5, name: 'Syllables and word parts', ex: 'rabbit, robot, jumping, unpack', books: tier5Books,
      about: 'Two-syllable words, endings like -ed and -ing, and the prefixes un- and re-. Your child reads and draws; you sit beside them.',
      week: 'This week: print three or four, in order.' }
  ];
  const LEGACY = { foundations: '1', 'learn-to-read': '2', blends: '3', advanced: '4', tier5: '5' };

  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const LS = window.LFFamily ? LFFamily.storage() : localStorage; // remembers each child's shelf
  const store = { get(k) { try { return LS.getItem(k); } catch (e) { return null; } }, set(k, v) { try { LS.setItem(k, v); } catch (e) {} } };

  const params = new URLSearchParams(location.search);
  if (params.get('from') === 'reading') $('#back').hidden = false;
  if (params.get('stage') || params.get('category')) document.body.classList.add('arrived');

  function initial() {
    const s = params.get('stage') || LEGACY[params.get('category')] || store.get('lf-littlebooks-shelf') || String((window.LFFamily && LFFamily.toolStage()) || 1);
    return SHELVES.some(x => x.id === s) ? s : '1';
  }

  // picker
  const ol = $('#stagePick');
  SHELVES.filter(s => s.n).forEach(s => {
    const li = el('li'); const b = el('button'); b.type = 'button'; b.dataset.shelf = s.id;
    b.setAttribute('aria-label', 'Stage ' + s.n + ': ' + s.name);
    b.append(el('span', 'n', String(s.n)), el('span', 'nm', s.name));
    li.append(b); ol.append(li);
  });
  document.querySelectorAll('[data-shelf]').forEach(b => b.addEventListener('click', () => show(b.dataset.shelf, true)));

  function focusLabel(book) {
    return (book.Focus || '').replace(/\s*\(Pairs with[^)]*\)/, '');
  }

  function card(book, key, type) {
    const li = el('li', 'book'); li.dataset.key = key;
    const f = focusLabel(book); if (f) li.append(el('span', 'num', f));
    li.append(el('h3', '', book.Cover));
    li.append(el('p', 'first', book.Draw1 ? 'Big letters to say, then draw' : (book.Story1 || '')));
    const acts = el('div', 'acts');
    const print = el('button', 'btn', 'Print'); print.type = 'button';
    print.addEventListener('click', async () => {
      print.disabled = true; print.textContent = 'Making…';
      await downloadPDF(book, key, type);
      print.disabled = false; print.textContent = 'Print';
    });
    const look = el('button', 'btn quiet', 'Look inside'); look.type = 'button'; look.setAttribute('aria-expanded', 'false');
    let inside = null;
    look.addEventListener('click', () => {
      if (inside) { inside.remove(); inside = null; look.textContent = 'Look inside'; look.setAttribute('aria-expanded', 'false'); return; }
      inside = el('li', 'inside'); inside.setAttribute('aria-label', 'Pages of ' + book.Cover);
      const pages = [['Cover', book.Cover, true], ...[1, 2, 3, 4, 5, 6].map(i => [String(i + 1), book['Story' + i] || '']), ['8', 'Back cover: a note for you about this book', true]];
      pages.forEach(([n, t, cov]) => {
        const p = el('div', 'pg' + (cov ? ' cover' : ''));
        if (!cov) p.append(el('span', 'pic'));
        p.append(el('span', 'txt' + (book.Draw1 ? ' big' : ''), t));
        const d = !cov && book['Draw' + (Number(n) - 1)]; if (d) p.append(el('small', '', d));
        p.append(el('i', '', n === 'Cover' ? '1' : n)); inside.append(p);
      });
      li.after(inside); look.textContent = 'Close'; look.setAttribute('aria-expanded', 'true');
    });
    const edit = el('a', 'edit', 'Change the words'); edit.href = 'editor.html?book=' + encodeURIComponent(key);
    acts.append(print, look, edit); li.append(acts);
    return li;
  }

  function show(id, user) {
    const s = SHELVES.find(x => x.id === id) || SHELVES[0];
    store.set('lf-littlebooks-shelf', s.id);
    document.querySelectorAll('[data-shelf]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shelf === s.id)));
    if (user) {
      const q = new URLSearchParams(location.search); q.delete('category'); q.delete('stage'); q.delete('shelf');
      q.set('stage', s.id); history.replaceState(null, '', '?' + q.toString());
    }
    const shelf = $('#shelf'); shelf.textContent = '';
    const head = el('section', 'shelfhead'); head.setAttribute('aria-labelledby', 'shelf-h');
    head.append(el('p', 'eyebrow', 'Stage ' + s.n));
    const h = el('h2', '', s.name); h.id = 'shelf-h'; h.tabIndex = -1; head.append(h);
    if (s.ex) { const p = el('p', 'ex', s.ex); head.append(p); }
    head.append(el('p', '', s.about));
    head.append(el('span', 'thisweek' + (s.together ? ' together' : ''), s.week));
    const howto = el('button', 'linkish foldlink', 'How to fold'); howto.type = 'button'; howto.addEventListener('click', () => $('#fold').showModal()); head.append(howto);
    shelf.append(head);
    const keys = s.order ? s.order.filter(k => k in s.books).concat(Object.keys(s.books).filter(k => !s.order.includes(k))) : Object.keys(s.books);
    const groups = s.split ? [...new Set(keys.map(s.split))] : [null];
    groups.forEach(g => {
      if (g) shelf.append(el('h3', 'group', g));
      const ul = el('ul', 'books');
      keys.filter(k => !g || s.split(k) === g).forEach(k => ul.append(card(s.books[k], k, s.id)));
      shelf.append(ul);
    });
    document.title = (s.n ? 'Stage ' + s.n + ' · ' : '') + 'Little Books · Learning Folk';
    if (user) h.focus({ preventScroll: false });
  }

  show(initial(), false);
  // ?book=key (from Today): bring that book into view and mark it
  const wantBook = params.get('book');
  if (wantBook) { const b = document.querySelector('.book[data-key="' + CSS.escape(wantBook) + '"]'); if (b) { b.classList.add('pick'); setTimeout(() => b.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200); } }
  if (window.LFFamily) LFFamily.chip();

  // folding help
  const fold = $('#fold');
  document.querySelectorAll('[data-open-fold]').forEach(b => b.addEventListener('click', () => fold.showModal()));
  fold.addEventListener('click', e => { if (e.target === fold) fold.close(); });
  if (location.hash === '#fold') fold.showModal();

  window.addEventListener('lf-print-failed', () => {
    const t = $('#toast'); t.textContent = 'Sorry, that book didn\'t print. Try again, or try another browser.'; t.hidden = false;
    setTimeout(() => { t.hidden = true; }, 5000);
  });
})();
