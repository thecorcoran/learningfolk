/*
  Fire Lookout: from the lookout tower you spot smoke. Before the fire spreads, your crew can clear a few
  patches of forest to make a firebreak. Fire spreads from tree to tree, side to side and up and down.
  Stages add rock and water, wind that throws sparks over a gap, two fires at once, and saving the most forest.
*/
(function () {
  'use strict';
  const { el } = MG;
  const LEVELS = [
    { stage: 'Cut a firebreak', crew: 2, m: ['ffffff', 'f*ffff', 'ffffff', 'ffffff', 'ffffff', 'fffffc'], rule: 'Smoke! Fire spreads from tree to tree: left, right, up and down, never corner to corner. Tap trees to clear them, then let it burn. Keep the fire away from the cabin.', hint: 'The fire can only reach the cabin through the trees touching it.' },
    { stage: 'Cut a firebreak', crew: 3, m: ['ffffffff', 'f*ffffff', 'ffffffff', 'ffffffff', 'ffffffff', 'fffcffff'], rule: 'This cabin sits on the bottom edge.', hint: 'Count the trees that touch the cabin. The edge of the map counts as safe.' },

    { stage: 'Rock and water', crew: 1, m: ['ffffrfff', 'f*ffrfff', 'ffffrfff', 'ffffffff', 'ffffrfff', 'ffffrffc'], rule: 'New: fire cannot burn rock or cross water. Use them as part of your break.', hint: 'Follow the rock wall. Where is the only way through?' },
    { stage: 'Rock and water', crew: 2, m: ['ffffwfff', 'f*ffwfff', 'ffffwfff', 'ffrfffff', 'ffffwffc', 'ffffffff'], rule: 'A creek runs down the middle, with two crossings.', hint: 'Each crossing needs one cleared tree.' },
    { stage: 'Rock and water', crew: 2, m: ['ffffrfff', 'f*ffffff', 'ffffrfff', 'rrffrfff', 'wwfrrffc', 'wwffffff'], rule: 'Rocks, a pond and two ways around.', hint: 'Look for the narrow places between the rocks.' },

    { stage: 'The wind', crew: 4, wind: 'E', m: ['ffffffff', 'f*ffffff', 'ffffffff', 'ffffffff', 'ffffffff', 'ffffffcf'], rule: 'New: the wind blows east. Sparks fly with it and can jump one cleared tree to land on the next. A break across the wind must be two trees thick.', hint: 'Fire coming from the west can jump a one-tree gap. Clear the tree west of the cabin and the one before it too.' },
    { stage: 'The wind', crew: 2, wind: 'E', m: ['fffffrff', 'f*fffrff', 'fffffrff', 'ffffffff', 'fffffrff', 'fffffrfc'], rule: 'Wind from the west again, and a gap in the rocks.', hint: 'A single cleared tree in the gap is not enough when the wind blows through it.' },

    { stage: 'Two fires', crew: 3, m: ['*fffffff', 'ffffffff', 'fffrrfff', 'fffcffff', 'ffffffff', 'fffffff*'], rule: 'New: two fires at once, from two sides.', hint: 'Both fires want the same cabin. Close every way in.' },
    { stage: 'Two fires', crew: 4, m: ['ffffwffff', 'f*ffwffff', 'ffffwffff', 'ffffffcff', 'ffffwffff', 'ffffwff*f'], rule: 'One fire beyond the creek, one close by.', hint: 'The near fire must be stopped close to the cabin. The far fire can be stopped at a crossing, or near the cabin too.' },

    { stage: 'Save the most forest', crew: 4, burnMax: 0, m: ['ffffffff', 'ffffffff', 'ff*fffff', 'ffffffff', 'ffffffff', 'ffffffff'], rule: 'New: no cabin this time. Save as many trees as you can. The fewer that burn, the better.', hint: 'A break far away saves only what is behind it. Where could four cleared trees stop everything?' },
    { stage: 'Save the most forest', crew: 3, burnMax: 9, m: ['ffffrfff', 'f*ffrfff', 'ffffffff', 'ffffrfff', 'rrrrrfff', 'ffffffff'], rule: 'Only three of the crew today. Let the rocks do some of the work.', hint: 'The rocks already fence the fire in on two sides. Close the gaps.' },

    { stage: 'Everything at once', crew: 5, wind: 'S', m: ['fffrfffff', 'f*frfffff', 'fffffffcf', 'ffrrfffff', 'ffffffff*', 'fffffffff'], rule: 'Two fires, rocks, and the wind blowing south. Keep the cabin safe.', hint: 'Above the cabin the wind can throw sparks over a gap. Make the break there two thick.' }
  ];
  const DIRS = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };
  const WIND_WORD = { N: 'north', S: 'south', E: 'east', W: 'west' };

  // which cells a fire burns, step by step, given the cleared trees
  function spread(m, cut, wind) {
    const R = m.length, C = m[0].length, burned = new Set(), steps = [];
    let front = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (m[r][c] === '*') { burned.add(r * C + c); front.push([r, c]); }
    steps.push(front.map(([r, c]) => r * C + c));
    const can = (r, c) => r >= 0 && c >= 0 && r < R && c < C && (m[r][c] === 'f' || m[r][c] === 'c') && !cut.has(r * C + c) && !burned.has(r * C + c);
    while (front.length) {
      const next = [];
      front.forEach(([r, c]) => {
        const nb = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]];
        if (wind) { const [a, b] = DIRS[wind]; nb.push([r + 2 * a, c + 2 * b]); }
        nb.forEach(([rr, cc]) => { if (can(rr, cc)) { burned.add(rr * C + cc); next.push([rr, cc]); } });
      });
      if (next.length) steps.push(next.map(([r, c]) => r * C + c));
      front = next;
    }
    return { burned, steps };
  }

  function setup(L, play, api) {
    const m = L.m, R = m.length, C = m[0].length;
    const cut = new Set();
    let busy = false, done = false;
    const info = el('p', { style: 'margin:0 0 8px;font-size:17px' });
    play.appendChild(info);
    const grid = el('div', { role: 'grid', 'aria-label': 'The forest', style: `display:grid;grid-template-columns:repeat(${C},minmax(30px,48px));gap:3px;max-width:${C * 51}px` });
    play.appendChild(grid);
    const cells = [];
    const look = { f: ['#5f8a4e', '🌲', 'tree'], r: ['#9c968a', '', 'rock'], w: ['#6d9fc0', '', 'water'], c: ['#e9dcc0', '🏠', 'cabin'], '*': ['#e07a2e', '🔥', 'fire'] };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const k = m[r][c], id = r * C + c;
      const b = el('button', { type: 'button', 'aria-label': look[k][2], style: `aspect-ratio:1;border:0;border-radius:6px;font-size:clamp(14px,3vw,22px);cursor:${k === 'f' ? 'pointer' : 'default'};padding:0` });
      b.addEventListener('click', () => {
        if (busy || done || k !== 'f') return;
        if (cut.has(id)) cut.delete(id);
        else if (cut.size < L.crew) cut.add(id);
        else { api.status(`Your crew can clear only ${L.crew} trees. Tap a cleared one to put it back.`); return; }
        api.status('');
        paint();
      });
      cells.push(b);
      grid.appendChild(b);
    }
    function paint(burnt) {
      for (let id = 0; id < R * C; id++) {
        const k = m[Math.floor(id / C)][id % C], b = cells[id];
        let [bg, t, name] = look[k];
        if (cut.has(id)) { bg = '#c9a77a'; t = '✕'; name = 'cleared'; }
        if (burnt && burnt.has(id) && k !== '*') { bg = k === 'c' ? '#7a2e1e' : '#3a2a22'; t = k === 'c' ? '🔥' : '·'; name = k === 'c' ? 'cabin burned' : 'burned'; }
        b.style.background = bg; b.style.color = '#fff'; b.textContent = t; b.setAttribute('aria-label', name);
      }
      info.textContent = `Crew: ${L.crew - cut.size} of ${L.crew} left to clear.` + (L.wind ? ` The wind blows ${WIND_WORD[L.wind]}.` : '');
    }
    paint();

    const total = m.join('').split('').filter((k) => k === 'f').length;
    const go = api.tool('Let it burn', () => {
      if (busy || done) return;
      busy = true; go.disabled = true;
      const { burned, steps } = spread(m, cut, L.wind);
      const shown = new Set();
      let s = 0;
      const tick = () => {
        steps[s].forEach((id) => shown.add(id));
        paint(shown);
        s++;
        if (s < steps.length) setTimeout(tick, 140);
        else finish(burned);
      };
      tick();
    }, { solid: true });
    function finish(burned) {
      busy = false; done = true;
      const cabins = [];
      m.forEach((row, r) => row.split('').forEach((k, c) => { if (k === 'c') cabins.push(r * C + c); }));
      const trees = [...burned].filter((id) => m[Math.floor(id / C)][id % C] === 'f').length;
      if ('burnMax' in L) {
        if (trees <= L.burnMax) api.solved(`${trees ? 'Only ' + trees : 'Not one'} tree${trees === 1 ? '' : 's'} burned beyond the first. ${total - trees - cut.size} trees were saved.`);
        else api.status(`${trees} trees burned. It can be done with ${L.burnMax ? 'only ' + L.burnMax : 'none'} burning. Try again.`);
      } else if (cabins.every((id) => !burned.has(id))) api.solved(`The cabin is safe. ${trees} trees burned.`);
      else api.status('The fire reached the cabin. Look at where it got through, then try again.');
      if (!api.isSolved()) api.tool('Try again', () => api.restart(), { solid: true });
    }
    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    window.MGT = { L, spread, R, C };
  }

  MG.start({ id: 'lookout', levels: LEVELS, setup });
})();
