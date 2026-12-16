/*
  MindGarden on Learning Folk: the shared frame for every puzzle game.
  A game hands MG.start() its levels and a function that sets one level up on the board.
  Progress is kept on this computer only (localStorage key learningfolk.mindgarden.v1).
*/
(function () {
  'use strict';
  const KEY = 'learningfolk.mindgarden.v1';

  function readAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeAll(all) {
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* private mode: play on without saving */ }
  }
  function progress(gameId) {
    const all = readAll();
    const g = all[gameId] || { solved: [], at: 0 };
    if (!Array.isArray(g.solved)) g.solved = [];
    return g;
  }
  function save(gameId, g) {
    const all = readAll();
    all[gameId] = g;
    writeAll(all);
  }

  // a small seeded random, so a level is the same puzzle every time it is opened
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach((c) => c && n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  }

  function start(game) {
    const g = progress(game.id);
    const levels = game.levels;
    const root = document.getElementById('game');
    const params = new URLSearchParams(location.search);
    let index = Math.min(levels.length - 1, Math.max(0, parseInt(params.get('level'), 10) - 1 || g.at || 0));
    if (index > unlocked()) index = unlocked();

    function unlocked() {
      // you may play any level up to one past the furthest you have solved
      let u = 0;
      for (let i = 0; i < levels.length; i++) if (g.solved.includes(i)) u = Math.max(u, i + 1);
      return Math.min(u, levels.length - 1);
    }

    function show(i) {
      index = i;
      g.at = i;
      save(game.id, g);
      history.replaceState(null, '', '?level=' + (i + 1));
      const L = levels[i];
      const first = i === 0 || levels[i - 1].stage !== L.stage;
      root.innerHTML = '';

      // the path of levels, grouped by stage
      const path = el('nav', { class: 'path', 'aria-label': 'Levels' });
      let lastStage = null;
      levels.forEach((lv, k) => {
        if (lv.stage !== lastStage) { path.appendChild(el('span', { class: 'stage', text: lv.stage })); lastStage = lv.stage; }
        const b = el('button', {
          type: 'button', text: String(k + 1), title: lv.stage + ', level ' + (k + 1),
          class: (g.solved.includes(k) ? 'done ' : '') + (k === i ? 'here' : ''),
          onclick: () => show(k)
        });
        if (k > unlocked()) b.disabled = true;
        path.appendChild(b);
      });
      root.appendChild(path);

      const board = el('section', { class: 'board' });
      board.appendChild(el('div', { class: 'rule' }, [
        first ? el('span', { class: 'new', text: 'New' }) : null,
        el('div', {}, [el('h2', { text: L.stage }), el('p', { text: L.rule })])
      ]));
      const play = el('div', { class: 'play' });
      board.appendChild(play);
      const status = el('p', { class: 'status', 'aria-live': 'polite' });
      board.appendChild(status);
      const tools = el('div', { class: 'tools' });
      board.appendChild(tools);
      const hintBox = el('div', { class: 'hint', hidden: '' });
      board.appendChild(hintBox);
      const solvedBox = el('div', { class: 'solved', hidden: '' });
      board.appendChild(solvedBox);
      root.appendChild(board);

      let isSolved = false;
      const api = {
        status(t) { status.textContent = t || ''; },
        tool(label, fn, opts) {
          const b = el('button', { type: 'button', class: 'btn' + (opts && opts.solid ? ' solid' : ''), text: label, onclick: fn });
          tools.appendChild(b);
          return b;
        },
        hint(t) {
          const b = api.tool('A hint', () => { hintBox.hidden = false; hintBox.textContent = t; b.disabled = true; });
        },
        rng: rng(L.seed || (i + 1) * 7919),
        solved(note) {
          if (isSolved) return;
          isSolved = true;
          if (!g.solved.includes(i)) g.solved.push(i);
          save(game.id, g);
          solvedBox.hidden = false;
          solvedBox.innerHTML = '';
          const last = i === levels.length - 1;
          solvedBox.appendChild(el('p', {}, [el('b', { text: last ? 'You have finished every level. ' : 'Solved. ' }), note || '']));
          if (!last) {
            const nb = el('button', { type: 'button', class: 'btn solid', text: 'Next level', onclick: () => show(i + 1) });
            solvedBox.appendChild(nb);
            setTimeout(() => nb.focus(), 50);
          } else {
            solvedBox.appendChild(el('a', { class: 'btn solid', href: '../', text: 'Back to MindGarden', style: 'text-decoration:none' }));
          }
          // refresh the path marks
          path.querySelectorAll('button').forEach((b, k) => {
            b.classList.toggle('done', g.solved.includes(k));
            b.disabled = k > unlocked();
          });
        },
        isSolved: () => isSolved,
        restart() { show(i); }
      };
      game.setup(L, play, api, i);
    }

    show(index);
  }

  window.MG = { start, progress, readAll, el, rng };
})();
