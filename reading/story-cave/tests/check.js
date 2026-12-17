/*
  Story Cave checks, run by tests/run.py:
  1. every name a story uses points at a real room or thing;
  2. every story can be won, by a search that plays it the way the page does (clocks and dangers included);
  3. each story's length and sentence length fit its level on the shelf.
*/
'use strict';
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..');

// gather the stories: the ones written in the page, then the ones in stories.js
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
global.window = {};
require(path.join(dir, 'stories.js'));
require(path.join(dir, 'reader2.js'));
require(path.join(dir, 'early.js'));
require(path.join(dir, 'reader3.js'));
const block = html.slice(html.indexOf('const DRAGON={'), html.indexOf('\nconst $=s=>'));
const { BUILT, SHELF } = new Function('window', block + ';return {BUILT,SHELF}')(global.window);
const level = Object.fromEntries(SHELF.map((s) => [s.id, s.lv]));

// the measures for each shelf level: [fewest words, most words, most words per sentence, fewest words per sentence]
const LEVELS = {
  0: { name: 'Stages 2–3', words: [100, 400], wps: [3, 6.5] },
  1: { name: 'Stage 4', words: [250, 900], wps: [3.5, 7] },
  2: { name: 'Stage 5', words: [400, 1300], wps: [4, 7.5] },
  3: { name: 'Stage 5', words: [400, 1400], wps: [4, 7.5] },
  4: { name: 'Reader 1', words: [1200, 3000], wps: [7, 11] },
  5: { name: 'Reader 2', words: [2400, 4500], wps: [8.5, 12] },
  6: { name: 'Reader 3', words: [4000, 9000], wps: [9.5, 14] }
};

let problems = 0;
const bad = (id, msg) => { problems++; console.log(`  FAIL ${id}: ${msg}`); };

function storyText(st) {
  const t = [st.intro || ''];
  st.rooms.forEach((r) => t.push(r.text));
  Object.values(st.things).forEach((x) => {
    ['look', 'read', 'talk', 'done', 'more', 'after', 'magicText', 'giveText'].forEach((k) => x[k] && t.push(x[k]));
    (x.ask || []).forEach((q) => t.push(q.a));
    Object.values(x.useOn || {}).forEach((u) => u.text && t.push(u.text));
    if (x.open && x.open.text) t.push(x.open.text);
  });
  return t.join(' ');
}
function measure(st) {
  const t = storyText(st).replace(/[“”]/g, '"');
  const words = t.match(/[A-Za-z’']+/g) || [];
  const sentences = t.split(/[.!?]+/).filter((s) => /[A-Za-z]/.test(s));
  return { words: words.length, wps: words.length / sentences.length };
}

function names(st) {
  const R = new Set(st.rooms.map((r) => r.id)), T = st.things;
  const need = (id, where) => { if (id && !T[id]) bad(st.id, `${where} names a thing "${id}" that is not defined`); };
  if (!R.has(st.start)) bad(st.id, `starts in a room "${st.start}" that is not defined`);
  st.rooms.forEach((r) => {
    (r.things || []).forEach((id) => need(id, `room ${r.id}`));
    (r.exits || []).forEach((x) => {
      if (!R.has(x.to)) bad(st.id, `a way out of ${r.id} goes to "${x.to}", which is not a room`);
      need(x.needs, `a way out of ${r.id}`);
      if (x.danger) need(x.danger.unless, `a danger in ${r.id}`);
    });
  });
  (st.pocket || []).forEach((id) => need(id, 'the starting pocket'));
  Object.entries(T).forEach(([id, x]) => {
    (x.find || []).forEach((f) => need(f, id));
    (x.magicFind || []).forEach((f) => need(f, id));
    need(x.becomes, id);
    (x.wants || []).forEach((f) => need(f, id));
    (x.gives || []).forEach((f) => need(f, id));
    (x.ask || []).forEach((q) => (q.gives || []).forEach((f) => need(f, id)));
    Object.entries(x.useOn || {}).forEach(([tid, u]) => { need(tid, id); need(u.becomes, id); (u.find || []).forEach((f) => need(f, id)); if (u.self && u.self !== 'gone') need(u.self, id); });
  });
  if (!Object.values(T).some((x) => x.win)) bad(st.id, 'has no way to win (no one with win: true)');
}

// play the story by search, as the page would
function solve(st) {
  const T = st.things, room = (id) => st.rooms.find((r) => r.id === id);
  const clocks = st.clocks || {};
  const start = { flags: [], chosen: {}, room: st.start, pocket: [...(st.pocket || [])], rt: {}, found: {}, got: {}, done: {}, parts: [], clock: null, moves: 0 };
  st.rooms.forEach((r) => { start.rt[r.id] = [...(r.things || [])]; });
  const enter = (S) => {
    const p = room(S.room).part;
    if (!p || S.parts.includes(p)) return false;
    S.parts.push(p);
    S.clock = clocks[p] ? { part: p, left: clocks[p].n } : null;
    return true;
  };
  enter(start);
  const key = (S) => JSON.stringify([[...S.flags].sort(), S.chosen, S.room, [...S.pocket].sort(), Object.fromEntries(Object.entries(S.rt).map(([k, v]) => [k, [...v].sort()])), Object.keys(S.found).sort(), S.got, Object.keys(S.done).sort(), S.clock]);
  const copy = (S) => JSON.parse(JSON.stringify(S));
  const here = (S) => S.rt[S.room].filter((id) => T[id]);
  const has = (S, id) => S.pocket.includes(id) || here(S).includes(id);
  const placeAll = (S, ids) => ids.filter((id) => T[id]).forEach((id) => {
    if (S.pocket.includes(id) || Object.values(S.rt).some((a) => a.includes(id))) return;
    S.rt[S.room].push(id);
  });
  const swap = (S, from, to) => { S.pocket = S.pocket.map((x) => (x === from ? to : x)); S.rt[S.room] = S.rt[S.room].map((x) => (x === from ? to : x)); };
  const seen = new Set([key(start)]);
  let frontier = [start], steps = 0;
  while (frontier.length && steps < 200) {
    steps++;
    const next = [];
    for (const S of frontier) {
      const out = [];
      // walking
      const fl = (f) => [].concat(f).every((x) => S.flags.includes(x)), setF = (n, f) => [].concat(f || []).forEach((x) => { if (!n.flags.includes(x)) n.flags.push(x); });
      (room(S.room).exits || []).forEach((x) => {
        if (!room(x.to)) return;
        if ((x.ifFlag && !fl(x.ifFlag)) || (x.unlessFlag && fl(x.unlessFlag)) || (x.needsFlag && !fl(x.needsFlag))) return;
        if (x.needs && T[x.needs] && !has(S, x.needs)) return;
        if (x.danger && !(x.danger.unless && has(S, x.danger.unless))) return;
        const n = copy(S); n.room = x.to; n.moves++;
        if (!enter(n) && n.clock) { n.clock.left--; if (n.clock.left <= 0) return; }
        out.push(n);
      });
      // looking, taking, magic words, using, giving, asking
      here(S).forEach((id) => {
        const t = T[id];
        if (t.find && t.find.length && !S.found[id]) { const n = copy(S); n.found[id] = 1; placeAll(n, t.find); out.push(n); }
        if (t.take && t.kind !== 'friend') { const n = copy(S); n.rt[n.room] = n.rt[n.room].filter((x) => x !== id); n.pocket.push(id); out.push(n); }
        if (t.lookSets && !fl(t.lookSets)) { const n = copy(S); setF(n, t.lookSets); out.push(n); }
        if (t.kind === 'friend') (t.ask || []).forEach((q, k) => {
          if (q.ifFlag && !fl(q.ifFlag)) return;
          if (q.group && S.chosen[id + ':' + q.group] != null) return;
          const gives = (q.gives || []).filter((g) => !S.pocket.includes(g));
          if (!gives.length && ![].concat(q.sets || []).some((x) => !fl(x)) && !q.group) return;
          const n = copy(S); gives.forEach((g) => n.pocket.push(g)); setF(n, q.sets); if (q.group) n.chosen[id + ':' + q.group] = k; out.push(n);
        });
      });
      [...here(S), ...S.pocket].forEach((id) => {
        const t = T[id];
        if (t.open && !S.found['open:' + id] && (!t.open.needs || S.pocket.includes(t.open.needs))) { const n = copy(S); n.found['open:' + id] = 1; if (t.open.becomes) swap(n, id, t.open.becomes); placeAll(n, t.open.find || []); setF(n, t.open.sets); out.push(n); }
        if (t.magicWord && (t.becomes || t.magicFind)) { const n = copy(S); if (t.becomes) swap(n, id, t.becomes); placeAll(n, t.magicFind || []); out.push(n); }
      });
      S.pocket.forEach((id) => {
        const t = T[id];
        Object.entries(t.useOn || {}).forEach(([tid, u]) => {
          if (tid === id || !has(S, tid)) return;
          if (!u.becomes && !u.self && !(u.find || []).length && !u.clock && !u.stopClock && !(u.sets && !fl(u.sets))) return;
          const n = copy(S);
          if (u.becomes) swap(n, tid, u.becomes);
          if (u.self === 'gone') n.pocket = n.pocket.filter((x) => x !== id); else if (u.self) n.pocket = n.pocket.map((x) => (x === id ? u.self : x));
          placeAll(n, u.find || []);
          if (u.clock && n.clock) n.clock.left += u.clock;
          if (u.stopClock) n.clock = null;
          setF(n, u.sets);
          out.push(n);
        });
        here(S).filter((f) => T[f].kind === 'friend').forEach((fid) => {
          const f = T[fid], wants = (f.wants || []).filter((w) => T[w]), got = S.got[fid] || [];
          if (S.done[fid] || !wants.includes(id) || got.includes(id)) return;
          const n = copy(S); n.pocket = n.pocket.filter((x) => x !== id); n.got[fid] = [...got, id];
          if (wants.every((w) => n.got[fid].includes(w))) {
            n.done[fid] = 1; setF(n, f.sets);
            (f.gives || []).filter((g) => T[g] && !n.pocket.includes(g)).forEach((g) => { for (const k in n.rt) n.rt[k] = n.rt[k].filter((y) => y !== g); n.pocket.push(g); });
            if (f.win) n.won = true;
          }
          out.push(n);
        });
      });
      for (const n of out) {
        if (n.won) return { won: true, actions: steps, moves: n.moves };
        const k = key(n);
        if (!seen.has(k)) { seen.add(k); next.push(n); }
      }
    }
    frontier = next;
  }
  return { won: false, states: seen.size };
}

// 4. the stage word check: a story on a phonics shelf uses only the spelling patterns taught by
//    that stage, plus a short list of tricky (heart) words, and the names of its people and animals.
const TRICKY = new Set(('a are by from has he his i is me my no of one said she so the to two was we what you ' +
  'have your give gives come comes love here do does for say says pocket').split(' '));
const NAMES = new Set('pip sam bud mom dad kit nan max tom ben deb meg ted'.split(' '));
const PATTERNS = [ // [pattern, what it is, the shelf level from which it is taught]
  [/igh/, 'igh', 1], [/ai|ay/, 'ai, ay', 1], [/ee|ea/, 'ee, ea', 1], [/oa|oe/, 'oa', 1], [/ie/, 'ie', 1],
  [/ar|or|er|ir|ur/, 'r after a vowel', 1], [/oi|oy/, 'oi, oy', 1], [/ou|ow/, 'ou, ow', 1], [/au|aw/, 'au, aw', 1],
  [/oo/, 'oo', 1], [/ew/, 'ew', 1], [/(?<!q)ue/, 'ue', 1], [/[^aeiou]y$/, 'y as a vowel', 1],
  [/c[eiy]/, 'soft c', 1], [/ge$|gy$|dge/, 'soft g', 1], [/al[lkt]/, 'al', 1],
  [/[aeiou][^aeiou]e[sd]?$/, 'silent e', 1],
  [/kn|wr|gn|mb/, 'silent letters', 2], [/ph/, 'ph', 2], [/tion/, 'tion', 2], [/[^aeiou]le$/, '-le', 2],
  [/^.*[aeiou].*(ed|ing)$/, 'an ending (-ed, -ing)', 2], [/[aeiou][^aeiou]+[aeiou]/, 'two syllables', 2],
];
function readText(st) { // everything a child reads on screen: the story, plus names, hints, buttons and the ending
  const t = [storyText(st), st.title || '', st.win || '', st.end || '', st.ending || ''];
  st.rooms.forEach((r) => { t.push(r.name || '', r.hint || ''); (r.exits || []).forEach((e) => t.push(e.label || '')); });
  Object.values(st.things).forEach((x) => { t.push(x.name || '', x.giveVerb || ''); (x.ask || []).forEach((q) => t.push(q.q || '')); });
  return t.filter((v) => typeof v === 'string').join(' ');
}
function untaught(st, lv) {
  const out = new Map();
  const words = readText(st).replace(/[’]/g, "'").toLowerCase().match(/[a-z']+/g) || [];
  for (let w of words) {
    w = w.replace(/^'+|'+$/g, '').replace(/'s$/, '');
    if (!w || TRICKY.has(w) || NAMES.has(w) || (st.words || []).some((x) => { x = x.toLowerCase(); return w === x || w === x + 's' || (x.endsWith('y') && w === x.slice(0, -1) + 'ies'); })) continue;
    for (const [re, what, from] of PATTERNS) {
      if (lv >= from) continue;
      if (what === 'two syllables' && /[aeiou](?:[^aeiou]|nc|ng|rc|rg|rs|rv|ns|lv)e[sd]?$/.test(w)) continue;
      if (what === 'an ending (-ed, -ing)' && w.length < 5) continue;
      if (re.test(w)) { out.set(w, what); break; }
    }
  }
  return out;
}

console.log('Story Cave stories');
for (const st of BUILT) {
  names(st);
  const r = solve(st);
  const m = measure(st), lv = LEVELS[level[st.id]];
  if (!r.won) bad(st.id, `can not be won (searched ${r.states} places in the story)`);
  let fit = '';
  if (lv) {
    if (m.words < lv.words[0] || m.words > lv.words[1]) bad(st.id, `${m.words} words; ${lv.name} stories run ${lv.words[0]}–${lv.words[1]}`);
    if (m.wps < lv.wps[0] || m.wps > lv.wps[1]) bad(st.id, `${m.wps.toFixed(1)} words a sentence; ${lv.name} stories run ${lv.wps[0]}–${lv.wps[1]}`);
    fit = lv.name;
  }
  if (level[st.id] <= 1) { // the Stages 2–3 and Stage 4 shelves are held to their sounds
    const u = untaught(st, level[st.id]);
    if (u.size) bad(st.id, `uses ${u.size} word(s) with sounds not yet taught at ${lv.name}: ` + [...u].slice(0, 12).map(([w, k]) => `${w} (${k})`).join(', '));
  }
  if (r.won) console.log(`  ok   ${st.title}: won in ${r.actions} steps (${r.moves} moves) · ${m.words} words · ${m.wps.toFixed(1)} a sentence · ${fit}`);
}
console.log(problems ? `${problems} problem(s)` : 'all stories pass');
process.exit(problems ? 1 : 0);
