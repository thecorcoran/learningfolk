/*
  Lamplighter: a lantern-grid puzzle. Tapping a lantern flips it and its neighbours.
  Each stage changes the rule itself: who the neighbours are, the size of the street,
  a picture to make instead of all-lit, stone posts, streets that wrap, and the fewest taps.
  Every puzzle is made by tapping backward from the goal, so every level can be solved.
*/
(function () {
  'use strict';
  const { el } = MG;

  const PICTURES = {
    cross4: ['.##.', '####', '####', '.##.'],
    frame4: ['####', '#..#', '#..#', '####'],
    arrow5: ['..#..', '.###.', '#####', '..#..', '..#..'],
    diamond5: ['..#..', '.#.#.', '#...#', '.#.#.', '..#..']
  };

  const LEVELS = [
    { stage: 'Light the street', rule: 'Tap a lantern: it flips, and so do the lanterns just above, below, left and right of it. Light every lantern.', n: 3, shape: 'plus', taps: 1, hint: 'Look for the lantern at the middle of the dark ones.' },
    { stage: 'Light the street', rule: 'Light every lantern.', n: 3, shape: 'plus', taps: 2, hint: 'Tapping the same lantern twice puts things back. Each lantern needs tapping once at most.' },
    { stage: 'Light the street', rule: 'Light every lantern.', n: 3, shape: 'plus', taps: 3, hint: 'Work from the top row down: fix a dark lantern by tapping the one just below it.' },

    { stage: 'Diagonal lanterns', rule: 'On this street a tap flips the lantern and the four lanterns at its corners, not its sides.', n: 3, shape: 'x', taps: 2, hint: 'A corner lantern only reaches the middle. The middle reaches all four corners.' },
    { stage: 'Diagonal lanterns', rule: 'Corners again.', n: 3, shape: 'x', taps: 3, hint: 'Notice that the corners and the middle never change the side lanterns, and the other way round.' },

    { stage: 'A longer street', rule: 'Four by four. Side neighbours again.', n: 4, shape: 'plus', taps: 3, hint: 'Fix the top row by tapping lanterns in the second row, then the second by tapping the third.' },
    { stage: 'A longer street', rule: 'Four by four.', n: 4, shape: 'plus', taps: 5, hint: 'Chase the dark lanterns down: for each dark one in a row, tap the lantern under it.' },

    { stage: 'Make the picture', rule: 'Do not light everything. Make the street look like the small picture.', n: 4, shape: 'plus', taps: 3, picture: 'cross4', hint: 'Compare the street with the picture square by square. Mark in your head which ones are wrong.' },
    { stage: 'Make the picture', rule: 'Make the picture.', n: 5, shape: 'plus', taps: 4, picture: 'arrow5', hint: 'Chasing still works: make each row match the picture by tapping in the row below.' },

    { stage: 'Stone posts', rule: 'Grey stones hold no lantern. They cannot be tapped and are never flipped.', n: 4, shape: 'plus', taps: 4, stones: 2, hint: 'A stone breaks the cross: a tap next to a stone flips fewer lanterns.' },

    { stage: 'Around the corner', rule: 'This street wraps around: the left edge touches the right edge, and the top touches the bottom.', n: 4, shape: 'plus', taps: 3, wrap: true, hint: 'A tap on the edge reaches across to the far side.' },

    { stage: 'Fewest taps', rule: 'Light every lantern using no more taps than the lamplighter allows.', n: 4, shape: 'plus', taps: 4, par: true, hint: 'Think before tapping. On these streets an undone tap still counts.' },
    { stage: 'Fewest taps', rule: 'Make the picture in no more taps than allowed.', n: 5, shape: 'plus', taps: 5, par: true, picture: 'diamond5', hint: 'Plan the whole top row first, then chase it down.' }
  ];

  function neighbours(L, r, c) {
    const n = L.n, out = [[r, c]];
    const d = L.shape === 'x' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of d) {
      let rr = r + dr, cc = c + dc;
      if (L.wrap) { rr = (rr + n) % n; cc = (cc + n) % n; }
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push([rr, cc]);
    }
    return out;
  }

  function setup(L, play, api) {
    const n = L.n, rand = api.rng;
    // stones
    const stone = Array.from({ length: n }, () => Array(n).fill(false));
    for (let k = 0; k < (L.stones || 0); k++) {
      let r, c; do { r = Math.floor(rand() * n); c = Math.floor(rand() * n); } while (stone[r][c]);
      stone[r][c] = true;
    }
    // goal
    const goal = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => L.picture ? PICTURES[L.picture][r][c] === '#' : true));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (stone[r][c]) goal[r][c] = false;
    // scramble: tap backward from the goal with distinct lanterns
    const board = goal.map((row) => row.slice());
    const flip = (b, r, c) => { for (const [rr, cc] of neighbours(L, r, c)) if (!stone[rr][cc]) b[rr][cc] = !b[rr][cc]; };
    const used = new Set();
    let tries = 0;
    while (used.size < L.taps && tries++ < 500) {
      const r = Math.floor(rand() * n), c = Math.floor(rand() * n);
      if (stone[r][c] || used.has(r * n + c)) continue;
      used.add(r * n + c); flip(board, r, c);
    }
    if (board.every((row, r) => row.every((v, c) => v === goal[r][c]))) { const r = 0, c = stone[0][0] ? 1 : 0; flip(board, r, c); used.add(r * n + c); }
    const par = used.size;

    let state = board.map((row) => row.slice());
    let taps = 0;
    const history = [];

    const wrapBox = el('div', { style: 'display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap;justify-content:center' });
    const grid = el('div', { role: 'grid', 'aria-label': 'Lanterns', style: `display:grid;grid-template-columns:repeat(${n},1fr);gap:8px;width:min(100%, ${n * 74}px)` });
    wrapBox.appendChild(grid);
    if (L.picture) {
      const pic = el('div', { 'aria-label': 'The picture to make', style: 'text-align:center' }, [el('p', { text: 'Make this', style: 'margin:0 0 6px;color:var(--muted);font-size:15px' })]);
      const pg = el('div', { style: `display:grid;grid-template-columns:repeat(${n},18px);gap:3px` });
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) pg.appendChild(el('span', { style: `width:18px;height:18px;border-radius:50%;display:block;${stone[r][c] ? 'background:#8d8a82;border-radius:4px' : goal[r][c] ? 'background:var(--gold)' : 'border:1.5px solid var(--line)'}` }));
      pic.appendChild(pg);
      wrapBox.appendChild(pic);
    }
    play.appendChild(wrapBox);

    function solvedNow() { return state.every((row, r) => row.every((v, c) => stone[r][c] || v === goal[r][c])); }

    function render() {
      grid.innerHTML = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (stone[r][c]) { grid.appendChild(el('div', { class: 'cell stone', 'aria-label': 'stone', style: 'aspect-ratio:1;border-radius:12px;background:repeating-linear-gradient(135deg,#9a968d 0 6px,#8a867d 6px 12px)' })); continue; }
        const lit = state[r][c];
        const b = el('button', {
          type: 'button', class: 'cell', 'aria-label': `lantern row ${r + 1} column ${c + 1}, ${lit ? 'lit' : 'dark'}`,
          style: `aspect-ratio:1;border-radius:50%;cursor:pointer;border:2px solid ${lit ? '#b07d12' : 'var(--line)'};background:${lit ? 'radial-gradient(circle at 50% 45%, #fff3c4 0 18%, #f2c14e 40%, #c98d12 100%)' : 'var(--soft)'};box-shadow:${lit ? '0 0 18px rgba(242,193,78,.7)' : 'none'};transition:background .15s, box-shadow .15s`,
          onclick: () => tap(r, c)
        });
        grid.appendChild(b);
      }
      const lit = state.flat().filter((v, i) => v && !stone[Math.floor(i / n)][i % n]).length;
      api.status(L.par ? `Taps: ${taps} of ${par} allowed.` : (L.picture ? `Taps: ${taps}.` : `${lit} of ${n * n - (L.stones || 0)} lit. Taps: ${taps}.`));
    }

    function tap(r, c) {
      if (api.isSolved()) return;
      history.push(state.map((row) => row.slice())); taps++;
      flip(state, r, c);
      render();
      if (solvedNow()) {
        if (L.par && taps > par) { api.status(`That works, but it took ${taps} taps. The lamplighter allows ${par}. Start over and try for fewer.`); return; }
        const word = taps === 1 ? 'tap' : 'taps';
        api.solved(taps <= par ? `${taps} ${word}. That is as few as the lamplighter needed.` : `${taps} ${word}.`);
      } else if (L.par && taps >= par) {
        api.status(`That is all ${par} taps. Start over, or undo and think again.`);
      }
    }

    api.tool('Undo', () => { if (!history.length || api.isSolved()) return; state = history.pop(); if (!L.par) taps = Math.max(0, taps - 1); render(); });
    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    render();
  }

  MG.start({ id: 'lanterns', levels: LEVELS, setup });
})();
