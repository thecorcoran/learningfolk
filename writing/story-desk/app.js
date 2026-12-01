// Story Desk · Writing Folk (moved from /reading/story-desk/ in Nov 2026; saved stories stay, since the database belongs to the whole site)
// Children draw, tell, label and write their own stories. Finished stories go on their bookshelf,
// and a story board prints as a little book. Everything is kept in this browser (IndexedDB).
// The kind of story follows the child's Reading Folk stage:
//   stage 1  "tell":  one picture, told aloud (a grown-up may write the words down)
//   stage 2  "label": one picture with word labels, and a sentence
//   stage 3+ "board": six pictures with a sentence each (beginning, middle, end)
'use strict';

const STAGES = {
  1: 'Letters and sounds', 2: 'First words', 3: 'Blends and digraphs', 4: 'Silent e, vowel teams, bossy r', 5: 'Syllables and word parts', 6: 'Reader'
};
const KINDS = {
  tell: { name: 'Draw and tell', panels: 1, blurb: 'Draw a picture, then tell your story out loud.' },
  label: { name: 'Draw and label', panels: 1, blurb: 'Draw a picture, put words on it, and write a sentence.' },
  board: { name: 'Story board', panels: 6, blurb: 'Six pictures, a sentence for each: a beginning, a middle and an end.' }
};
const kindForStage = st => (st <= 1 ? 'tell' : st === 2 ? 'label' : 'board');
const COLORS = ['#2B2B2B', '#9C3D2F', '#E0703A', '#D9A21B', '#2F7D5B', '#5B7FA6', '#7A5AA6', '#8A6340', '#E58FB0', '#FFFFFF'];
const KID_COLORS = ['#2F7D5B', '#9C3D2F', '#5B7FA6', '#D9A21B', '#7A5AA6', '#8A6340'];
const SIZE = 900; // canvas pixels (square, like a little-book picture frame)
const MAX_REC = 180; // seconds

// ---------- storage ----------
const db = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('lf-story-desk', 1);
    r.onupgradeneeded = () => { const d = r.result; ['kids', 'stories', 'blobs', 'meta'].forEach(n => d.createObjectStore(n, { keyPath: 'id' })); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const s = t.objectStore(store); const out = fn(s); t.oncomplete = () => res(out && 'result' in out ? out.result : out); t.onerror = () => rej(t.error); }); };
  return {
    all: store => tx(store, 'readonly', s => s.getAll()),
    get: (store, id) => tx(store, 'readonly', s => s.get(id)),
    put: (store, v) => tx(store, 'readwrite', s => s.put(v)),
    del: (store, id) => tx(store, 'readwrite', s => s.delete(id))
  };
})();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
async function putBlob(blob) { if (!blob) return null; const id = uid('b'); await db.put('blobs', { id, blob }); return id; }
async function getBlob(id) { if (!id) return null; const r = await db.get('blobs', id); return r ? r.blob : null; }

// ---------- the family (shared with every Learning Folk tool) ----------
const FAM = window.LFFamily || null;
async function allKids() { return FAM ? FAM.children() : db.all('kids'); }
async function putKid(k) { if (FAM) FAM.save({ id: k.id, name: k.name, stage: k.stage, color: k.color }); else await db.put('kids', k); }
function chooseKid(id) { S.kidId = id; setPref('kid', id); if (FAM) FAM.setActive(id); }

// ---------- state ----------
const S = { kids: [], kidId: null, story: null, panel: 0, view: 'desk', urls: [], backTitle: (new URLSearchParams(location.search).get('title') || '').slice(0, 80).trim() || null };
const kid = () => S.kids.find(k => k.id === S.kidId) || null;

// ---------- small helpers ----------
const $ = s => document.querySelector(s);
const app = $('#app');
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3500); }
function url(blob) { if (!blob) return ''; const u = URL.createObjectURL(blob); S.urls.push(u); return u; }
function freeUrls() { S.urls.forEach(u => URL.revokeObjectURL(u)); S.urls = []; }
function dot(k) { const d = h('span', { class: 'dot' }, (k.name || '?')[0].toUpperCase()); d.style.background = k.color; return d; }
function fmt(sec) { return Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0'); }
function setPref(k, v) { try { localStorage.setItem('lf-sd-' + k, v); } catch (e) {} }
function getPref(k) { try { return localStorage.getItem('lf-sd-' + k); } catch (e) { return null; } }

// ---------- header ----------
function renderWho() {
  const k = kid();
  $('#whoBtn').hidden = !k;
  if (k) { $('#whoName').textContent = k.name; $('#whoDot').textContent = k.name[0].toUpperCase(); $('#whoDot').style.background = k.color; }
}
$('#homeBtn').onclick = () => leaveEditor().then(renderDesk);
$('#shelfBtn').onclick = () => leaveEditor().then(renderShelf);
$('#grownBtn').onclick = () => gate(openGrownups);
$('#whoBtn').onclick = () => pickKid();

// ---------- desk ----------
async function renderDesk() {
  S.view = 'desk'; freeUrls(); app.textContent = '';
  const k = kid();
  if (!k) { app.append(h('div', { class: 'card hello' }, h('h1', {}, 'Welcome to Story Desk'), h('p', { class: 'muted' }, 'A grown-up sets things up first: who is writing, and their reading stage.'), h('button', { class: 'btn', onclick: () => gate(() => editKid(null)) }, 'Set up for a grown-up'))); return; }
  const kind = kindForStage(k.stage);
  app.append(h('div', { class: 'hello' }, h('p', { class: 'eyebrow' }, (k.stage >= 6 ? 'Reader' : 'Stage ' + k.stage + ' · ' + STAGES[k.stage])), h('h1', {}, 'Hello, ' + k.name + '.')));
  const starts = h('div', { class: 'starts' });
  // "Write it back": Today and Read to Me open Story Desk with the title of a story the child has just heard
  const back = S.backTitle && !(await db.all('stories')).some(s => s.kid === k.id && s.title === S.backTitle && !s.finished);
  if (back) starts.append(h('button', { class: 'start main', type: 'button', onclick: () => { const t = S.backTitle; S.backTitle = null; newStory(kind, t); } }, h('h2', {}, 'Write it back: ' + S.backTitle), h('p', {}, k.stage <= 1 ? 'The story you heard. Draw the best part, then tell it.' : 'The story you heard. Draw it and write it in your own words.'), h('span', { class: 'btn big' }, 'Start')));
  starts.append(h('button', { class: 'start' + (back ? '' : ' main'), type: 'button', onclick: () => newStory(kind) }, h('h2', {}, KINDS[kind].name), h('p', {}, KINDS[kind].blurb), h('span', { class: back ? 'btn line' : 'btn big' }, 'Start a new story')));
  if (k.stage >= 3) starts.append(h('button', { class: 'start', type: 'button', onclick: () => newStory('label') }, h('h2', {}, 'One picture'), h('p', {}, 'Just one picture with words on it.'), h('span', { class: 'btn line' }, 'Start')));
  app.append(starts);
  const all = (await db.all('stories')).filter(s => s.kid === k.id && !s.finished).sort((a, b) => b.updated.localeCompare(a.updated));
  app.append(h('h2', { class: 'sec' }, 'On my desk'));
  if (!all.length) app.append(h('p', { class: 'muted' }, 'Stories you are still working on wait here.'));
  else {
    const ul = h('ul', { class: 'drafts' });
    for (const s of all) {
      const img = await panelImage(s.panels[0]);
      ul.append(h('li', {}, h('button', { type: 'button', onclick: () => openStory(s.id) }, h('img', { src: img ? url(img) : '', alt: '' }), h('span', {}, s.title || 'Untitled'))));
    }
    app.append(ul);
  }
}

// ---------- stories ----------
function blankPanel() { return { draw: null, text: '', labels: [], audio: null, audioSec: 0 }; }
async function newStory(kind, title = '') {
  const k = kid(); const now = new Date().toISOString();
  const s = { id: uid('s'), kid: k.id, kind, title, created: now, updated: now, finished: false, panels: Array.from({ length: KINDS[kind].panels }, blankPanel) };
  await db.put('stories', s);
  openStory(s.id);
}
async function openStory(id) {
  S.story = await db.get('stories', id); S.panel = 0;
  renderEditor();
}
async function saveStory() {
  if (!S.story) return;
  S.story.updated = new Date().toISOString();
  await db.put('stories', S.story);
  const el = $('#savedNote'); if (el) el.textContent = 'Saved';
}
let saveT = null;
function saveSoon() { const el = $('#savedNote'); if (el) el.textContent = 'Saving…'; clearTimeout(saveT); saveT = setTimeout(saveStory, 700); }
async function leaveEditor() {
  if (S.view !== 'editor') return;
  stopRecording();
  await flushCanvas();
  clearTimeout(saveT); await saveStory();
}

// ---------- drawing ----------
let pad, ctx, undo = [], drawing = false, last = null, brush = { color: COLORS[0], size: 14, erase: false }, canvasDirty = false;
async function flushCanvas() {
  if (!pad || !canvasDirty || !S.story) return;
  canvasDirty = false;
  const blob = await new Promise(r => pad.toBlob(r, 'image/png'));
  const p = S.story.panels[S.panel];
  const old = p.draw; p.draw = await putBlob(blob);
  if (old) db.del('blobs', old);
}
async function loadCanvas(p) {
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, SIZE, SIZE);
  undo = []; canvasDirty = false;
  const b = await getBlob(p.draw);
  if (b) { const img = await blobImage(b); ctx.drawImage(img, 0, 0, SIZE, SIZE); }
}
function blobImage(b) { return new Promise((res, rej) => { const i = new Image(); const u = URL.createObjectURL(b); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = rej; i.src = u; }); }
function pos(e) { const r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) * SIZE / r.width, y: (e.clientY - r.top) * SIZE / r.height }; }
function setupPad() {
  pad = $('#pad'); ctx = pad.getContext('2d');
  pad.addEventListener('pointerdown', e => {
    if (placing) { placeLabel(e); return; }
    pad.setPointerCapture(e.pointerId);
    undo.push(ctx.getImageData(0, 0, SIZE, SIZE)); if (undo.length > 25) undo.shift();
    drawing = true; last = pos(e); stroke(last, last);
  });
  pad.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); stroke(last, p); last = p; });
  const end = () => { if (drawing) { drawing = false; canvasDirty = true; saveSoon(); } };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
}
function stroke(a, b) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = brush.size;
  ctx.strokeStyle = brush.erase ? '#fff' : brush.color;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + 0.01, b.y); ctx.stroke();
}

// ---------- labels (stage 2) ----------
let placing = null;
function renderLabels() {
  const box = $('#labels'); if (!box) return; box.textContent = '';
  S.story.panels[S.panel].labels.forEach((l, i) => {
    const sp = h('span', { title: 'Tap to take this word off', role: 'button', tabindex: '0' }, l.word);
    sp.style.left = (l.x * 100) + '%'; sp.style.top = (l.y * 100) + '%';
    const rm = () => { S.story.panels[S.panel].labels.splice(i, 1); renderLabels(); saveSoon(); };
    sp.onclick = rm; sp.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') rm(); };
    box.append(sp);
  });
}
function startLabel() {
  const word = ($('#labelWord').value || '').trim();
  if (!word) { $('#labelWord').focus(); return; }
  placing = word; document.body.classList.add('placing');
  $('#labelHint').textContent = 'Now tap your picture where "' + word + '" goes.';
}
function placeLabel(e) {
  const p = pos(e);
  S.story.panels[S.panel].labels.push({ word: placing, x: p.x / SIZE, y: p.y / SIZE });
  placing = null; document.body.classList.remove('placing');
  $('#labelWord').value = ''; $('#labelHint').textContent = 'Tap a word to take it off.';
  renderLabels(); saveSoon();
}

// ---------- recording ----------
let rec = null, recChunks = [], recT = null, recStart = 0;
async function toggleRecording() {
  if (rec) { stopRecording(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = []; rec = new MediaRecorder(stream);
    rec.ondataavailable = e => { if (e.data.size) recChunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const sec = (Date.now() - recStart) / 1000;
      const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' }); rec = null;
      const p = S.story.panels[S.panel]; const old = p.audio;
      p.audio = await putBlob(blob); p.audioSec = Math.round(sec); if (old) db.del('blobs', old);
      await saveStory(); renderRecorder();
    };
    rec.start(); recStart = Date.now(); renderRecorder();
    recT = setInterval(() => { const s = (Date.now() - recStart) / 1000; const t = $('#recTime'); if (t) t.textContent = fmt(s) + ' / ' + fmt(MAX_REC); if (s >= MAX_REC) stopRecording(); }, 250);
  } catch (e) { toast('The microphone is not available. A grown-up can allow it in the browser settings.'); }
}
function stopRecording() { clearInterval(recT); if (rec && rec.state !== 'inactive') rec.stop(); }
async function renderRecorder() {
  const box = $('#recorder'); if (!box) return; box.textContent = '';
  const p = S.story.panels[S.panel]; const big = S.story.kind === 'tell';
  const on = !!rec;
  const label = on ? 'Stop' : (p.audio ? (big ? 'Tell it again' : 'Record again') : (big ? 'Tell your story' : 'Read it aloud'));
  box.append(h('div', { class: 'rec' },
    h('button', { class: 'recbtn' + (on ? ' on' : '') + (big ? ' huge' : ''), type: 'button', onclick: toggleRecording, 'aria-pressed': String(on) }, h('span', { class: 'r' }), label),
    on ? h('span', { class: 'time', id: 'recTime' }, '0:00 / ' + fmt(MAX_REC)) : null));
  if (p.audio && !on) {
    const b = await getBlob(p.audio);
    if (b) box.append(h('p', { class: 'muted', style: 'margin:10px 0 4px;font-size:15px' }, 'Your voice:'), h('audio', { controls: true, src: url(b), style: 'width:100%' }));
  }
}

// ---------- editor ----------
async function renderEditor() {
  S.view = 'editor'; freeUrls(); app.textContent = ''; placing = null; document.body.classList.remove('placing');
  const s = S.story, k = kid(), kind = KINDS[s.kind], p = s.panels[S.panel];
  const head = h('div', { class: 'edhead' }, h('div', {}, h('p', { class: 'eyebrow' }, kind.name), h('h1', {}, s.kind === 'board' ? 'Picture ' + (S.panel + 1) + ' of 6' : (s.kind === 'tell' ? 'Draw, then tell' : 'Draw, then label'))));
  app.append(head);
  const title = h('input', { class: 'titlebox', placeholder: s.kind === 'tell' ? 'Title (a grown-up can write it)' : 'Title', value: s.title, 'aria-label': 'Story title', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'sentences', autocorrect: 'off' });
  title.oninput = () => { s.title = title.value; saveSoon(); };
  app.append(title);

  if (s.kind === 'board') {
    const nav = h('div', { class: 'panels', role: 'group', 'aria-label': 'Pictures in this story' });
    const groups = [['Beginning', [0, 1]], ['Middle', [2, 3]], ['End', [4, 5]]];
    for (const [g, idx] of groups) {
      const row = h('div', { class: 'row' });
      for (const i of idx) {
        const b = h('button', { type: 'button', 'aria-current': String(i === S.panel), 'aria-label': 'Picture ' + (i + 1) }, String(i + 1));
        const img = await getBlob(s.panels[i].draw);
        if (img) { b.style.backgroundImage = 'url(' + url(img) + ')'; b.textContent = ''; }
        b.onclick = async () => { if (i === S.panel) return; stopRecording(); await flushCanvas(); await saveStory(); S.panel = i; renderEditor(); };
        row.append(b);
      }
      nav.append(h('div', { class: 'grp' }, h('small', {}, g), row));
    }
    app.append(nav);
  }

  const ed = h('div', { class: 'editor' });
  // drawing side
  const tools = h('div', { class: 'tools' });
  COLORS.forEach(c => {
    const b = h('button', { class: 'swatch', type: 'button', 'aria-label': c === '#FFFFFF' ? 'White' : 'Color', 'aria-pressed': String(!brush.erase && brush.color === c) });
    b.style.background = c; b.onclick = () => { brush.color = c; brush.erase = false; renderTools(); }; tools.append(b);
  });
  const er = h('button', { class: 'tool', type: 'button', 'aria-pressed': String(brush.erase) }, 'Eraser');
  er.onclick = () => { brush.erase = !brush.erase; renderTools(); };
  const sizes = h('div', { class: 'sizes' });
  [['Thin', 6], ['Medium', 14], ['Thick', 32]].forEach(([n, v]) => { const b = h('button', { class: 'tool', type: 'button', 'aria-pressed': String(brush.size === v) }, n); b.onclick = () => { brush.size = v; renderTools(); }; sizes.append(b); });
  const un = h('button', { class: 'tool', type: 'button' }, 'Undo'); un.onclick = () => { const d = undo.pop(); if (d) { ctx.putImageData(d, 0, 0); canvasDirty = true; saveSoon(); } };
  const cl = h('button', { class: 'tool', type: 'button' }, 'Clear'); cl.onclick = () => { undo.push(ctx.getImageData(0, 0, SIZE, SIZE)); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, SIZE, SIZE); canvasDirty = true; saveSoon(); };
  tools.append(er, un, cl, sizes);
  function renderTools() { const old = tools; renderEditorToolsState(old); }
  const drawcard = h('div', { class: 'card drawcard' },
    h('div', { class: 'canvaswrap' }, h('canvas', { id: 'pad', width: SIZE, height: SIZE, 'aria-label': 'Drawing space' }), h('div', { class: 'labels', id: 'labels' })),
    tools);
  ed.append(drawcard);

  // words side
  const side = h('div', { class: 'side' });
  if (s.kind === 'board') side.append(h('p', { class: 'prompt' }, ['Who is in your story, and where are they?', 'What happens first?', 'Then what happens?', 'What goes wrong, or what is fun?', 'How does it get better?', 'How does it end?'][S.panel]));
  if (s.kind === 'label') {
    const inp = h('input', { id: 'labelWord', class: 'titlebox', style: 'margin:0', placeholder: 'A word', 'aria-label': 'Word for your picture', spellcheck: 'false', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off' });
    inp.onkeydown = e => { if (e.key === 'Enter') startLabel(); };
    side.append(h('div', { class: 'card' }, h('h2', {}, 'Put words on your picture'), h('div', { class: 'row' }, inp, h('button', { class: 'btn', type: 'button', onclick: startLabel }, 'Add')), h('p', { class: 'muted', id: 'labelHint', style: 'margin:8px 0 0;font-size:15px' }, 'Write a word, tap Add, then tap your picture.')));
  }
  const write = h('textarea', { class: 'writebox', 'aria-label': s.kind === 'tell' ? 'The words of the story' : 'Your sentence', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'sentences', autocomplete: 'off' });
  write.value = p.text || ''; write.oninput = () => { s.panels[S.panel].text = write.value; saveSoon(); };
  if (s.kind === 'tell') {
    side.append(h('div', { class: 'card' }, h('h2', {}, 'Tell your story'), h('div', { id: 'recorder' }),
      h('details', { class: 'grown', style: 'margin-top:14px' }, h('summary', {}, 'Grown-up: write down what they said'), h('p', { class: 'muted', style: 'font-size:15px;margin:8px 0' }, 'Write their words exactly, then read them back while pointing under each word.'), write)));
  } else {
    side.append(h('div', { class: 'card' }, h('h2', {}, s.kind === 'board' ? 'Write a sentence' : 'Write a sentence about it'), h('p', { class: 'muted', style: 'font-size:15px;margin:0 0 8px' }, 'Say each word slowly and write the sounds you hear.'), write,
      h('div', { id: 'recorder', style: 'margin-top:12px' })));
  }
  ed.append(side);
  app.append(ed);

  const foot = h('div', { class: 'foot' }, h('span', { class: 'saved', id: 'savedNote' }, 'Saved'));
  if (s.kind === 'board' && S.panel < 5) foot.append(h('button', { class: 'btn line', type: 'button', onclick: async () => { stopRecording(); await flushCanvas(); await saveStory(); S.panel++; renderEditor(); } }, 'Next picture'));
  foot.append(h('button', { class: 'btn soft', type: 'button', onclick: async () => { await leaveEditor(); toast('It is on your desk for later.'); renderDesk(); } }, 'Save for later'));
  foot.append(h('button', { class: 'btn', type: 'button', onclick: finishStory }, 'Finished! Put it on my shelf'));
  app.append(foot);

  setupPad(); await loadCanvas(p); renderLabels(); renderRecorder();
}
function renderEditorToolsState(tools) {
  tools.querySelectorAll('.swatch').forEach((b, i) => b.setAttribute('aria-pressed', String(!brush.erase && brush.color === COLORS[i])));
  const t = tools.querySelectorAll('.tool');
  t[0].setAttribute('aria-pressed', String(brush.erase));
  const sizes = tools.querySelectorAll('.sizes .tool'); [6, 14, 32].forEach((v, i) => sizes[i].setAttribute('aria-pressed', String(brush.size === v)));
}
async function finishStory() {
  stopRecording(); await flushCanvas();
  const s = S.story;
  if (!s.title.trim()) { $('.titlebox').focus(); toast('Give your story a title first.'); return; }
  s.finished = true; s.finishedOn = new Date().toISOString(); await saveStory();
  S.view = 'shelf'; toast('It is on your bookshelf.'); renderShelf(s.id);
}

// a panel's picture with its labels, as a PNG blob
async function panelImage(p) {
  const b = await getBlob(p.draw);
  if (!b && !(p.labels && p.labels.length)) return null;
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, SIZE, SIZE);
  if (b) x.drawImage(await blobImage(b), 0, 0, SIZE, SIZE);
  if (p.labels && p.labels.length) {
    try { await document.fonts.load('700 44px Andika'); } catch (e) {}
    x.font = '700 44px Andika, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const l of p.labels) {
      const w = x.measureText(l.word).width + 28, hh = 64, lx = l.x * SIZE, ly = l.y * SIZE;
      x.fillStyle = '#fff'; x.strokeStyle = '#2B2B2B'; x.lineWidth = 4;
      x.beginPath(); x.roundRect ? x.roundRect(lx - w / 2, ly - hh / 2, w, hh, 12) : x.rect(lx - w / 2, ly - hh / 2, w, hh); x.fill(); x.stroke();
      x.fillStyle = '#2B2B2B'; x.fillText(l.word, lx, ly + 2);
    }
  }
  return new Promise(r => c.toBlob(r, 'image/png'));
}

// ---------- bookshelf ----------
async function renderShelf(openId) {
  S.view = 'shelf'; freeUrls(); app.textContent = '';
  const k = kid(); if (!k) return renderDesk();
  const books = (await db.all('stories')).filter(s => s.kid === k.id && s.finished).sort((a, b) => (a.finishedOn || a.updated).localeCompare(b.finishedOn || b.updated));
  app.append(h('div', { class: 'shelfhead' }, h('div', {}, h('p', { class: 'eyebrow' }, k.name + "'s"), h('h1', {}, 'Bookshelf')), h('button', { class: 'btn line', type: 'button', onclick: renderDesk }, 'Back to my desk')));
  if (!books.length) { app.append(h('div', { class: 'card empty' }, 'When you finish a story, it goes here.')); return; }
  const perRow = Math.max(2, Math.floor((app.clientWidth - 36) / 168));
  for (let i = 0; i < books.length; i += perRow) {
    const row = h('div', { class: 'shelf shelfrow' });
    for (const s of books.slice(i, i + perRow)) {
      const img = await panelImage(s.panels[0]);
      const c = h('button', { class: 'cover', type: 'button', onclick: () => openBook(s.id, 0) }, h('div', { class: 'bk' }, h('img', { src: img ? url(img) : '', alt: '' }), h('b', {}, s.title || 'Untitled'), h('small', {}, 'by ' + k.name)));
      c.querySelector('.bk').style.setProperty('--c', k.color);
      row.append(c);
    }
    app.append(row);
  }
  if (openId) openBook(openId, 0);
}
async function openBook(id, page) {
  S.view = 'reader'; freeUrls(); app.textContent = '';
  const s = await db.get('stories', id); const k = kid(); const n = s.panels.length;
  const p = s.panels[page];
  const r = h('div', { class: 'reader' });
  r.append(h('div', { class: 'shelfhead' }, h('div', {}, h('p', { class: 'eyebrow' }, 'by ' + k.name), h('h1', {}, s.title || 'Untitled')), h('button', { class: 'btn line', type: 'button', onclick: () => renderShelf() }, 'Back to the shelf')));
  const img = await panelImage(p);
  const pg = h('div', { class: 'page' }, img ? h('img', { src: url(img), alt: 'Picture ' + (page + 1) }) : null, p.text ? h('p', {}, p.text) : null);
  const a = await getBlob(p.audio);
  if (a) pg.append(h('audio', { controls: true, src: url(a), style: 'width:100%;margin-top:10px', 'aria-label': 'Hear ' + k.name + ' read this page' }));
  r.append(pg);
  if (n > 1) r.append(h('div', { class: 'pagenav' },
    h('button', { class: 'btn soft', type: 'button', disabled: page === 0, onclick: () => openBook(id, page - 1) }, '← Back'),
    h('span', {}, (page + 1) + ' of ' + n),
    h('button', { class: 'btn', type: 'button', disabled: page === n - 1, onclick: () => openBook(id, page + 1) }, 'Next →')));
  const acts = h('div', { class: 'foot' });
  if (s.kind === 'board') acts.append(h('button', { class: 'btn', type: 'button', onclick: () => printBook(s) }, 'Print as a little book'));
  acts.append(h('button', { class: 'btn soft', type: 'button', onclick: async () => { s.finished = false; await db.put('stories', s); S.story = s; S.panel = 0; renderEditor(); } }, 'Change it'));
  r.append(acts);
  app.append(r);
}
async function printBook(s) {
  if (typeof downloadPDF !== 'function') { toast('Printing is still loading. Try again in a moment.'); return; }
  const k = kid();
  const pngs = [];
  for (const p of s.panels) { const b = await panelImage(p); pngs.push(b ? new Uint8Array(await b.arrayBuffer()) : null); }
  const book = { Cover: s.title || 'My Story', TheEnd: 'The End', Images: pngs, CoverImage: pngs[0], ByLabel: 'Written by', ByLabel2: 'Pictures by', ByName: k.name,
    BackTitle: 'About this book',
    Back: [k.name + ' wrote and drew this book on Story Desk' + (s.finishedOn ? ', ' + new Date(s.finishedOn).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '') + '.', 'Read it together. Then let ' + k.name + ' read it to someone else.'] };
  s.panels.forEach((p, i) => { book['Story' + (i + 1)] = (p.text || '').trim(); });
  window.addEventListener('lf-print-failed', () => toast('Sorry, that did not print. Try again.'), { once: true });
  await downloadPDF(book, (s.title || 'my-story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-story', 'story');
}

// ---------- kids ----------
function pickKid() {
  const d = $('#dlg'); d.textContent = '';
  d.append(h('h2', {}, "Who's writing?"));
  const ul = h('ul', { class: 'kids' });
  S.kids.forEach(k => ul.append(h('li', {}, dot(k), h('span', { class: 'grow' }, k.name, h('br'), h('small', { class: 'muted' }, k.stage >= 6 ? 'Reader' : 'Stage ' + k.stage)), h('button', { class: 'btn' + (k.id === S.kidId ? '' : ' line'), type: 'button', onclick: async () => { d.close(); await leaveEditor(); chooseKid(k.id); renderWho(); renderDesk(); } }, k.id === S.kidId ? 'Writing now' : 'Me!'))));
  d.append(ul, h('div', { class: 'foot' }, h('button', { class: 'quiet', type: 'button', onclick: () => d.close() }, 'Close')));
  d.showModal();
}
function editKid(k) {
  const d = $('#dlg'); d.textContent = '';
  const name = h('input', { value: k ? k.name : '', 'aria-label': "Child's name", autocomplete: 'off' });
  const stage = k ? k.stage : 1;
  const sp = h('div', { class: 'stagepick', role: 'radiogroup', 'aria-label': 'Reading stage' });
  for (const st of [1, 2, 3, 4, 5, 6]) sp.append(h('label', {}, h('input', { type: 'radio', name: 'st', value: String(st), checked: st === stage }), h('span', {}, h('b', {}, st >= 6 ? 'Reader' : 'Stage ' + st), ' · ' + STAGES[st] + ' — ' + KINDS[kindForStage(st)].name)));
  d.append(h('h2', {}, k ? 'Change ' + k.name : 'Who is writing?'),
    h('div', { class: 'field' }, h('label', {}, "Child's name"), name),
    h('div', { class: 'field' }, h('span', {}, 'Reading stage'), sp, h('small', { class: 'muted' }, "Use the stage from Sound Studio (Grown-ups → Starting point). The stage sets what kind of story they make.")),
    h('div', { class: 'foot' },
      h('button', { class: 'quiet', type: 'button', onclick: () => d.close() }, 'Cancel'),
      h('button', { class: 'btn', type: 'button', onclick: async () => {
        const n = name.value.trim(); if (!n) { name.focus(); return; }
        const st = Number(sp.querySelector('input:checked').value);
        const rec = k || { id: uid('k'), color: KID_COLORS[S.kids.length % KID_COLORS.length] };
        rec.name = n; rec.stage = st; await putKid(rec);
        S.kids = await allKids(); if (!k || !S.kidId) chooseKid(rec.id);
        d.close(); renderWho(); S.view === 'grown' ? openGrownups() : renderDesk();
      } }, 'Save')));
  if (!d.open) d.showModal(); name.focus();
}

// ---------- grown-ups ----------
function gate(then) {
  const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
  const d = $('#dlg'); d.textContent = '';
  const inp = h('input', { inputmode: 'numeric', 'aria-label': 'Answer', style: 'width:6rem;text-align:center;font-size:22px' });
  const fb = h('p', { class: 'muted', 'aria-live': 'polite' });
  const go = () => { if (parseInt(inp.value, 10) === a + b) { d.close(); then(); } else { fb.textContent = 'Not quite. Try again.'; inp.value = ''; inp.focus(); } };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  d.append(h('h2', {}, 'Grown-ups only'), h('p', {}, 'What is ' + a + ' + ' + b + '?'), h('div', { class: 'row' }, inp, h('button', { class: 'btn', type: 'button', onclick: go }, 'Enter')), fb,
    h('div', { class: 'foot' }, h('button', { class: 'quiet', type: 'button', onclick: () => d.close() }, 'Back')));
  d.showModal(); inp.focus();
}
async function openGrownups() {
  await leaveEditor();
  S.view = 'grown'; freeUrls(); app.textContent = '';
  const g = h('div', { class: 'gp' }, h('div', { class: 'shelfhead' }, h('h1', {}, 'Grown-ups'), h('button', { class: 'btn line', type: 'button', onclick: renderDesk }, 'Back to the desk')));
  // children
  const ul = h('ul', { class: 'kids' });
  S.kids.forEach(k => ul.append(h('li', {}, dot(k), h('span', { class: 'grow' }, h('b', {}, k.name), ' · ' + (k.stage >= 6 ? 'Reader' : 'Stage ' + k.stage) + ': ' + KINDS[kindForStage(k.stage)].name), h('button', { class: 'btn line', type: 'button', onclick: () => editKid(k) }, 'Change'))));
  g.append(h('section', { class: 'card' }, h('h3', {}, 'Children'), h('p', { class: 'muted' }, 'Each child has their own desk and bookshelf. Children and stages are shared by every Learning Folk tool; you can also change them on ', h('a', { href: '/family/' }, 'Our family'), '.'), ul, h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn', type: 'button', onclick: () => editKid(null) }, 'Add a child'))));
  // how it works
  g.append(h('section', { class: 'card' }, h('h3', {}, 'How Story Desk follows the path'),
    h('p', {}, h('b', {}, 'Stage 1, Draw and tell. '), 'Your child draws, then records the story in their own voice. You can write their words down and read them back, pointing under each word.'),
    h('p', {}, h('b', {}, 'Stage 2, Draw and label. '), 'Your child writes single words on the picture and one sentence. Let them spell by sounds; "kat" for cat is a good sign that they hear every sound.'),
    h('p', {}, h('b', {}, 'Stages 3 to 5, Story board. '), 'Six pictures, a sentence each, with a beginning, a middle and an end. Finished story boards print as a little book for the shelf at home.'),
    h('p', { class: 'muted' }, 'Spell-check is off on purpose. Praise the sounds they heard; correct gently later, and only words with patterns they have been taught.')));
  // keep safe
  const fileIn = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: e => importFile(e.target.files[0]) });
  const sec = h('section', { class: 'card' }, h('h3', {}, 'Keep their work safe'),
    h('p', {}, 'Stories are kept in this browser on this device. Save a copy now and then, and keep it with your family photos.'),
    h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: exportAll }, 'Save a copy of everything'), h('button', { class: 'btn line', type: 'button', onclick: () => fileIn.click() }, 'Bring back a saved copy'), fileIn));
  if ('showDirectoryPicker' in window) sec.append(h('p', { style: 'margin-top:14px' }, 'Used the earlier Story Desk that saved to a folder? Bring those stories in: they go on each child\'s bookshelf.'), h('button', { class: 'btn line', type: 'button', onclick: importOldFolder }, 'Bring in stories from a Story Desk folder'));
  g.append(sec);
  // stories list (delete)
  const all = await db.all('stories');
  if (all.length) {
    const list = h('ul', { class: 'kids' });
    all.sort((a, b) => b.updated.localeCompare(a.updated)).forEach(s => {
      const k = S.kids.find(x => x.id === s.kid);
      list.append(h('li', {}, h('span', { class: 'grow' }, h('b', {}, s.title || 'Untitled'), ' · ' + (k ? k.name : 'no one') + ' · ' + (s.finished ? 'on the shelf' : 'on the desk')),
        h('button', { class: 'quiet', type: 'button', onclick: async () => { if (!confirm('Delete "' + (s.title || 'Untitled') + '"? This cannot be undone.')) return; for (const p of s.panels) { if (p.draw) await db.del('blobs', p.draw); if (p.audio) await db.del('blobs', p.audio); } await db.del('stories', s.id); openGrownups(); } }, 'Delete')));
    });
    g.append(h('section', { class: 'card' }, h('h3', {}, 'All stories'), list));
  }
  app.append(g);
}
function b64(blob) { return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); }
async function exportAll() {
  const kids = await allKids(), stories = await db.all('stories'), blobs = {};
  for (const s of stories) for (const p of s.panels) for (const id of [p.draw, p.audio]) if (id) { const b = await getBlob(id); if (b) blobs[id] = await b64(b); }
  const data = JSON.stringify({ app: 'story-desk', version: 1, saved: new Date().toISOString(), kids, stories, blobs });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = 'story-desk-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function importFile(f) {
  if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'story-desk') throw new Error('not a Story Desk file');
    for (const [id, du] of Object.entries(d.blobs || {})) await db.put('blobs', { id, blob: await (await fetch(du)).blob() });
    for (const k of d.kids || []) await putKid(k);
    for (const s of d.stories || []) await db.put('stories', s);
    S.kids = await allKids(); if (!S.kidId && S.kids[0]) chooseKid(S.kids[0].id);
    renderWho(); toast('Brought back ' + (d.stories || []).length + ' stories.'); openGrownups();
  } catch (e) { toast('That file could not be read.'); }
}
async function importOldFolder() {
  try {
    const root = await window.showDirectoryPicker({ mode: 'read' });
    let profiles = [];
    try { profiles = JSON.parse(await (await (await root.getFileHandle('profiles.json')).getFile()).text()); } catch (e) {}
    let storiesDir = root; try { storiesDir = await root.getDirectoryHandle('Stories'); } catch (e) {}
    let n = 0;
    const kidFor = async (slugOrId) => {
      const pr = profiles.find(p => p.id === slugOrId || p.slug === slugOrId);
      const nm = pr ? pr.name : (slugOrId || 'My child');
      let k = S.kids.find(x => x.name.toLowerCase() === String(nm).toLowerCase());
      if (!k) { k = { id: uid('k'), name: nm, stage: 2, color: KID_COLORS[S.kids.length % KID_COLORS.length] }; await putKid(k); S.kids.push(k); }
      return k;
    };
    const readPost = async (dir, fallbackKid) => {
      let meta; try { meta = JSON.parse(await (await (await dir.getFileHandle('post.json')).getFile()).text()); } catch (e) { return false; }
      const k = await kidFor(meta.author || fallbackKid);
      let draw = null, audio = null;
      try { draw = await putBlob(await (await dir.getFileHandle('drawing.png')).getFile()); } catch (e) {}
      try { audio = await putBlob(await (await dir.getFileHandle('audio-1.webm')).getFile()); } catch (e) {}
      const when = meta.created || new Date().toISOString();
      await db.put('stories', { id: uid('s'), kid: k.id, kind: 'label', title: meta.title || 'My Story', created: when, updated: meta.updated || when, finished: true, finishedOn: when, panels: [{ draw, text: meta.storyText || '', labels: [], audio, audioSec: 0 }] });
      n++; return true;
    };
    for await (const [name, h1] of storiesDir.entries()) {
      if (h1.kind !== 'directory') continue;
      if (await readPost(h1, null)) continue;
      for await (const [, h2] of h1.entries()) if (h2.kind === 'directory') await readPost(h2, name);
    }
    S.kids = await allKids(); if (!S.kidId && S.kids[0]) chooseKid(S.kids[0].id);
    renderWho(); toast(n ? 'Brought in ' + n + ' stories. They are on the bookshelf.' : 'No stories found in that folder.'); openGrownups();
  } catch (e) { if (e.name !== 'AbortError') toast('That folder could not be read.'); }
}

// ---------- start ----------
(async function init() {
  if (FAM) {
    // Children made in Story Desk before the family existed join the family. If the family already has a
    // child of the same name, their stories move to that child.
    for (const k of await db.all('kids')) {
      if (FAM.get(k.id)) continue;
      const same = FAM.children().find(c => c.name.trim().toLowerCase() === String(k.name).trim().toLowerCase());
      if (same) {
        for (const s of await db.all('stories')) if (s.kid === k.id) { s.kid = same.id; await db.put('stories', s); }
        await db.del('kids', k.id);
      } else FAM.save({ id: k.id, name: k.name, stage: k.stage, color: k.color });
    }
  }
  S.kids = await allKids();
  const saved = FAM && FAM.active() ? FAM.active().id : getPref('kid');
  S.kidId = (S.kids.find(k => k.id === saved) || S.kids[0] || {}).id || null;
  renderWho(); renderDesk();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
window.addEventListener('pagehide', () => { if (S.view === 'editor') { flushCanvas(); saveStory(); } });
