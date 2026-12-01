// The Learning Folk family: one list of children, shared by every tool in the house.
//   LFFamily.children()          -> [{ id, name, stage, color, reading, math }]
//     stage:   the reading stage, 1-5, or 6 = Reader
//     reading: false when the child is not doing Reading Folk (their stage is kept)
//     math:    the Number Folk stage, 1-6, or null when the child is not doing Number Folk
//     writing: false when the child is not doing Writing Folk
//     wstage:  the Writing Folk stage once the child is a Reader, 6-13 (until then writing follows the reading stage)
//     track:   the high school track (writing stages 10-13): 'greatbooks' (the default) or 'own'
//   LFFamily.active()            -> the child using the tools right now (or null if no family yet)
//   LFFamily.setActive(id)
//   LFFamily.save(child)         -> add or update a child
//   LFFamily.remove(id)
//   LFFamily.storage()           -> a localStorage look-alike that keeps each child's progress apart
//   LFFamily.chip()              -> shows a small "who's here" button on the page (bottom left)
// Progress saved before a family existed belongs to the first child; it is copied to them the first
// time each tool asks for it. With no family set up, everything works exactly as before.
(function () {
  'use strict';
  const KEY = 'lf-family';
  // what "just some tools" starts with, until a family picks
  const DEFAULT_INCLUDE = { reading: ['rtm', 'book'], number: ['n-games', 'n-fg'], writing: ['w-table', 'desk', 'w-letter'] };
  const COLORS = ['#2F7D5B', '#9C3D2F', '#5B7FA6', '#B7860F', '#7A5AA6', '#8A6340'];
  const ls = (() => { try { const t = '__lf'; localStorage.setItem(t, t); localStorage.removeItem(t); return localStorage; } catch (e) { return null; } })();
  const mem = {};
  const raw = {
    get: k => (ls ? ls.getItem(k) : (k in mem ? mem[k] : null)),
    set: (k, v) => { if (ls) { try { ls.setItem(k, v); } catch (e) {} } else mem[k] = String(v); },
    del: k => { if (ls) ls.removeItem(k); else delete mem[k]; }
  };

  // The family record carries a version, so a later change can upgrade what is saved on the device.
  //   1: { children, active }                      (before Nov 30 2026; no version field)
  //   2: + child.reading, child.math, settings      (all optional, so version 1 reads as version 2 unchanged)
  //   3: + child.writing, child.wstage, child.track (Writing Folk; optional too: writing is on and follows reading)
  const VERSION = 3;
  function upgrade(f) { if (!f.version || f.version < 3) f.version = 3; return f; }
  function load() { try { const f = JSON.parse(raw.get(KEY) || 'null'); if (f && Array.isArray(f.children)) return upgrade(f); } catch (e) {} return { version: VERSION, children: [], active: null }; }
  function store(f) { f.version = VERSION; raw.set(KEY, JSON.stringify(f)); }
  const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const F = {
    children() { return load().children.slice(); },
    get(id) { return load().children.find(c => c.id === id) || null; },
    active() {
      const f = load(); if (!f.children.length) return null;
      return f.children.find(c => c.id === f.active) || f.children[0];
    },
    first() { return load().children[0] || null; },
    setActive(id) { const f = load(); if (f.children.some(c => c.id === id)) { f.active = id; store(f); } },
    save(child) {
      const f = load();
      // a change starts from the child as saved, so a field left out (their colour, their other stage) stays as it was
      const had = child.id ? f.children.find(x => x.id === child.id) : null;
      const c = Object.assign(had ? Object.assign({}, had) : { id: uid(), name: 'Child', stage: 1, color: COLORS[f.children.length % COLORS.length] }, child);
      c.stage = Math.min(6, Math.max(1, Number(c.stage) || 1)); // 6 = Reader: reads on their own, past stage 5
      if ('math' in child) c.math = child.math == null || child.math === '' || child.math === 'off' ? null : Math.min(6, Math.max(1, Number(child.math) || 1));
      if ('reading' in child) c.reading = child.reading !== false;
      if ('writing' in child) c.writing = child.writing !== false;
      if ('track' in child) c.track = child.track === 'own' ? 'own' : 'greatbooks';
      if ('wstage' in child) c.wstage = child.wstage == null || child.wstage === '' ? null : Math.min(13, Math.max(6, Number(child.wstage) || 6));
      const i = f.children.findIndex(x => x.id === c.id);
      if (i >= 0) f.children[i] = Object.assign(f.children[i], c); else f.children.push(c);
      if (!f.active) f.active = c.id;
      store(f); return c;
    },
    remove(id) { const f = load(); f.children = f.children.filter(c => c.id !== id); if (f.active === id) f.active = f.children[0] ? f.children[0].id : null; store(f); },
    stage() { const a = F.active(); return a ? a.stage : null; },
    // the phonics stage a tool should open at (Readers use stage 5 material)
    toolStage() { const a = F.active(); return a ? Math.min(5, a.stage) : null; },
    stageName(n) { return ({ 1: 'Letters and sounds', 2: 'First words', 3: 'Blends and digraphs', 4: 'Silent e, vowel teams, bossy r', 5: 'Syllables and word parts', 6: 'Reader' })[n] || ''; },
    stageLabel(n) { return n >= 6 ? 'Reader' : 'Stage ' + n; },

    // Number Folk: its own stage for each child, apart from the reading stage
    mathStage(id) { const c = id ? F.get(id) : F.active(); return c && c.math != null ? c.math : null; },
    mathStageName(n) { return ({ 1: 'Counting and quantity', 2: 'Adding and taking away', 3: 'Tens and ones', 4: 'Bigger numbers', 5: 'Times and sharing', 6: 'Parts of the whole' })[n] || ''; },
    // Writing Folk: stages 1-5 are the reading stage (a child spells with the code they read); once a child is a
    // Reader (reading stage 6), writing has its own stage, 6-13, set in Our family (6 until then)
    writingStage(id) { const c = id ? F.get(id) : F.active(); if (!c) return null; return c.stage <= 5 ? c.stage : Math.min(13, Math.max(6, c.wstage || 6)); },
    writingStageName(n) { return ({ 1: 'Letters and sounds', 2: 'First words', 3: 'Blends and digraphs', 4: 'Silent e, vowel teams, bossy r', 5: 'Syllables and word parts', 6: 'Retelling', 7: 'Describing and explaining', 8: 'Comparing and weighing', 9: 'The question', 10: 'High school, year 1', 11: 'High school, year 2', 12: 'High school, year 3', 13: 'High school, year 4' })[n] || ''; },
    // ---- how this family uses each program (one setting for the whole family) ----
    //   mode: 'path'  = our program: the full daily plan, minus any tools left out
    //         'tools' = just some tools, alongside another curriculum: only the tools picked, on Today
    //         'off'   = not using: hidden everywhere; nothing is deleted
    PROGRAMS: ['reading', 'writing', 'number'],
    settings() {
      const f = load(), s = f.settings || {};
      const out = { programs: {}, leaveOut: {}, include: {} };
      F.PROGRAMS.forEach(p => {
        const m = s.programs && s.programs[p];
        out.programs[p] = m === 'tools' || m === 'off' ? m : 'path';
        out.leaveOut[p] = (s.leaveOut && Array.isArray(s.leaveOut[p])) ? s.leaveOut[p].slice() : [];
        out.include[p] = (s.include && Array.isArray(s.include[p])) ? s.include[p].slice() : (DEFAULT_INCLUDE[p] || []).slice();
      });
      return out;
    },
    saveSettings(s) { const f = load(); f.settings = s; store(f); },
    mode(program) { return F.settings().programs[program] || 'path'; },
    // the tools of a program a family has switched on, given that program's full list of tool keys
    toolOn(program, key) {
      const s = F.settings(), m = s.programs[program];
      if (m === 'off') return false;
      if (m === 'tools') return s.include[program].includes(key);
      return !s.leaveOut[program].includes(key);
    },
    // which programs a child is doing: the family uses the program, and the child is in it
    // ('reading' and 'writing': on unless turned off for that child; 'number': on once the child has a math stage)
    uses(child, program) {
      if (!child || F.mode(program) === 'off') return false;
      if (program === 'reading') return child.reading !== false;
      if (program === 'number') return child.math != null;
      if (program === 'writing') return child.writing !== false;
      return false;
    },

    // per-child storage: key "<base>@<childId>"; no family -> the plain key
    keyFor(base, id) { const c = id ? F.get(id) : F.active(); return c ? base + '@' + c.id : base; },
    storage(childId) {
      return {
        getItem(k) {
          const c = childId ? F.get(childId) : F.active();
          if (!c) return raw.get(k);
          let v = raw.get(k + '@' + c.id);
          const first = F.first();
          if (v == null && first && first.id === c.id && !raw.get('lf-adopted:' + k)) {
            const old = raw.get(k);
            if (old != null) { raw.set(k + '@' + c.id, old); v = old; }
            raw.set('lf-adopted:' + k, c.id);
          }
          return v;
        },
        setItem(k, v) { const c = childId ? F.get(childId) : F.active(); raw.set(c ? k + '@' + c.id : k, String(v)); },
        removeItem(k) { const c = childId ? F.get(childId) : F.active(); raw.del(c ? k + '@' + c.id : k); },
        key(i) { return ls ? ls.key(i) : Object.keys(mem)[i]; },
        get length() { return ls ? ls.length : Object.keys(mem).length; }
      };
    },

    // the "who's here" button and chooser
    chip(opts = {}) {
      const kids = F.children(); if (!kids.length) return null;
      const home = opts.home || '/family/';
      if (!document.getElementById('lf-fam-style')) {
        const st = document.createElement('style'); st.id = 'lf-fam-style';
        st.textContent = `.lf-fam-chip{position:fixed;left:14px;bottom:14px;z-index:900;display:inline-flex;align-items:center;gap:8px;background:#fff;border:2px solid #DDD5C7;border-radius:999px;padding:4px 14px 4px 4px;font:700 16px/1.2 "Atkinson Hyperlegible","Trebuchet MS",system-ui,sans-serif;color:#2B2B2B;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.08)}
.lf-fam-chip:hover{border-color:#2F7D5B}.lf-fam-dot{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 15px Georgia,serif;flex:none}
.lf-fam-dlg{border:0;border-radius:22px;padding:22px 24px;max-width:420px;width:calc(100% - 28px);background:#fff;color:#2B2B2B;font:18px/1.5 "Atkinson Hyperlegible","Trebuchet MS",system-ui,sans-serif}
.lf-fam-dlg::backdrop{background:rgba(0,0,0,.35)}.lf-fam-dlg h2{font:400 28px/1.2 Georgia,serif;margin:0 0 12px}
.lf-fam-dlg ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.lf-fam-dlg li button{width:100%;display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #DDD5C7;border-radius:16px;padding:8px 12px;font-weight:700;font-size:20px;font-family:inherit;color:inherit;cursor:pointer;text-align:left}
.lf-fam-dlg li button[aria-current=true]{border-color:#2F7D5B;background:#DCEBDF}.lf-fam-dlg .lf-fam-foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:15px}
.lf-fam-dlg a{color:#2F7D5B}.lf-fam-dlg .lf-fam-x{background:none;border:0;color:#5E5E5E;text-decoration:underline;font:inherit;cursor:pointer}
@media print{.lf-fam-chip{display:none}}`;
        document.head.appendChild(st);
      }
      const dot = c => { const d = document.createElement('span'); d.className = 'lf-fam-dot'; d.style.background = c.color; d.textContent = (c.name || '?')[0].toUpperCase(); return d; };
      const a = F.active();
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lf-fam-chip'; b.title = 'Who is here? Tap to change';
      b.append(dot(a), document.createTextNode(a.name));
      b.onclick = () => {
        const d = document.createElement('dialog'); d.className = 'lf-fam-dlg';
        const h = document.createElement('h2'); h.textContent = "Who's here?"; d.append(h);
        const ul = document.createElement('ul');
        F.children().forEach(c => {
          const li = document.createElement('li'); const btn = document.createElement('button'); btn.type = 'button';
          btn.setAttribute('aria-current', String(c.id === a.id)); btn.append(dot(c), document.createTextNode(c.name));
          btn.onclick = () => { if (c.id !== a.id) { F.setActive(c.id); if (opts.onChange) opts.onChange(c); else location.reload(); } d.close(); };
          li.append(btn); ul.append(li);
        });
        d.append(ul);
        const foot = document.createElement('div'); foot.className = 'lf-fam-foot';
        const link = document.createElement('a'); link.href = home; link.textContent = 'Grown-ups: our family';
        const x = document.createElement('button'); x.type = 'button'; x.className = 'lf-fam-x'; x.textContent = 'Close'; x.onclick = () => d.close();
        foot.append(link, x); d.append(foot);
        d.addEventListener('close', () => d.remove());
        document.body.append(d); d.showModal();
      };
      (opts.parent || document.body).append(b);
      return b;
    }
  };
  // ---- keeping the family's work safe on this device ----
  // Browsers may clear a site's saved work when space runs low unless the site asks to keep it. Firefox asks
  // the person once, so this is only called from a grown-up page (Our family), never from a child's tool.
  F.keep = {
    async status() { try { return navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null; } catch (e) { return null; } },
    async ask() { try { return navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : null; } catch (e) { return null; } }
  };
  // Safari (iPhone, iPad and Mac) may delete a website's saved work after about a week without a visit,
  // unless the site has been added to the Home Screen or the Dock. True when that applies right now.
  F.safariTab = function () {
    const ua = navigator.userAgent || '';
    const safari = /Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg|OPR|Android)/.test(ua);
    const installed = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    return safari && !installed;
  };
  F.isIOS = function () { return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
  // when the family last saved everything to a file (Our family), as an ISO date, or null
  F.lastBackup = function () { return raw.get('lf-backup-saved') || null; };
  F.markBackup = function () { raw.set('lf-backup-saved', new Date().toISOString()); };

  window.LFFamily = F;
})();
