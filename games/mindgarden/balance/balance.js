/*
  The Mill Scales: a balance game that climbs from adding weights to solving two unknowns.
  Every level is a real step: each stage adds one new rule.
*/
(function () {
  'use strict';
  const { el } = MG;

  // item kinds: weight {k:'w', v}, sack {k:'sack', v, known, kind:'oats'|'rye'}
  const W = (v) => ({ k: 'w', v });
  const S = (v, known, kind) => ({ k: 'sack', v, known: !!known, kind: kind || 'oats' });

  const LEVELS = [
    { stage: 'Weights on one side', rule: 'Put brass weights on the right pan until the scale hangs level.',
      left: [S(7, true)], tray: [1, 2, 4, 5], sides: 'right', hint: 'The sack weighs 7. Which weights add up to 7? Try 5 and 2.' },
    { stage: 'Weights on one side', rule: 'A heavier sack. More than one weight will be needed.',
      left: [S(15, true)], tray: [2, 4, 5, 6, 8, 10], sides: 'right', hint: 'Start with the 10. What is left to make 15?' },
    { stage: 'Weights on one side', rule: 'Two sacks this time. Add them first.',
      left: [S(9, true), S(6, true)], tray: [3, 5, 7, 8, 10], sides: 'right', hint: '9 and 6 make 15. Now find weights that make 15.' },

    { stage: 'Weights on both sides', rule: 'Now a weight may go beside the sack. It adds to that side.',
      left: [S(7, true)], tray: [3, 10], sides: 'both', hint: 'Put the 10 on the right. The left needs 3 more to match it.' },
    { stage: 'Weights on both sides', rule: 'Use either pan.',
      left: [S(11, true)], tray: [2, 4, 15], sides: 'both', hint: '15 is more than 11. How much more? Put that much beside the sack.' },
    { stage: 'Weights on both sides', rule: 'Use either pan. There is more than one way.',
      left: [S(13, true)], tray: [2, 5, 10, 20], sides: 'both', hint: 'Try the 20 on the right. 13 and how much make 20?' },

    { stage: 'The mystery sack', rule: 'This sack has no label. Balance it, then say what it weighs.',
      left: [S(6)], tray: [1, 2, 3, 4, 5], sides: 'right', ask: 'sack', hint: 'Watch which way the scale tips. Add weights until it hangs level.' },
    { stage: 'The mystery sack', rule: 'A mystery sack, and weights on either pan.',
      left: [S(9)], tray: [1, 2, 5, 10], sides: 'both', ask: 'sack', hint: 'If the 10 on the right balances the sack with 1 beside it, the sack is 1 less than 10.' },

    { stage: 'Two sacks alike', rule: 'These sacks weigh the same as each other. Balance them, then say what one sack weighs.',
      left: [S(4), S(4), W(1)], tray: [2, 3, 5, 6], sides: 'right', ask: 'sack', hint: 'Once it is level, take away the 1. What is left is shared by two sacks.' },
    { stage: 'Two sacks alike', rule: 'Three sacks, all alike.',
      left: [S(5), S(5), S(5)], tray: [2, 3, 5, 10], sides: 'right', ask: 'sack', hint: 'Three sacks together weigh what is on the right. Share it three ways.' },

    { stage: 'Take the same off both sides', rule: 'The scale is already level. Take off the same thing from each side (tap one, then its match) until one kind of thing stands alone.',
      left: [S(4), S(4), S(4), W(2)], right: [S(4), W(2), W(8)], tray: [], sides: 'none', ask: 'strip', hint: 'Take one sack off each side. Then take the 2 off each side.' },
    { stage: 'Take the same off both sides', rule: 'Keep the scale level: whatever leaves one side must leave the other.',
      left: [S(3), S(3), S(3), S(3), W(5)], right: [S(3), S(3), W(5), W(6)], tray: [], sides: 'none', ask: 'strip', hint: 'Two sacks can come off each side, and the 5s too.' },

    { stage: 'Two kinds of sack', rule: 'Oats and rye weigh different amounts. Both scales are level. Find each.',
      pair: [{ left: [S(4, false, 'oats'), S(5, false, 'rye')], right: [W(9)] },
             { left: [S(4, false, 'oats'), S(4, false, 'oats'), S(5, false, 'rye')], right: [W(13)] }],
      ask: 'two', hint: 'The second scale has one more sack of oats than the first, and 4 more weight. So what does oats weigh?' },
    { stage: 'Two kinds of sack', rule: 'Compare the two scales.',
      pair: [{ left: [S(6, false, 'rye'), S(4, false, 'oats')], right: [W(10)] },
             { left: [S(6, false, 'rye'), S(6, false, 'rye'), S(4, false, 'oats')], right: [W(16)] }],
      ask: 'two', hint: 'The second scale has one more sack of rye, and 6 more weight.' }
  ];

  const sum = (arr) => arr.reduce((a, it) => a + it.v, 0);

  // ---- drawing a scale (SVG) ----
  const NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; }

  function drawItem(g, it, x, y, opts) {
    const grp = svg('g', { transform: `translate(${x},${y})`, class: 'item' + (opts.click ? ' clickable' : '') + (opts.selected ? ' selected' : '') });
    if (it.k === 'w') {
      grp.appendChild(svg('path', { d: 'M-14,0 L14,0 L10,-24 L-10,-24 Z', fill: '#B88A3E', stroke: '#6F5222', 'stroke-width': 2 }));
      grp.appendChild(svg('rect', { x: -4, y: -30, width: 8, height: 7, rx: 2, fill: '#8C6A2E' }));
      const t = svg('text', { x: 0, y: -7, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#2b1d07' }); t.textContent = it.v; grp.appendChild(t);
    } else {
      const col = it.kind === 'rye' ? '#9a7b55' : '#d9c08c';
      grp.appendChild(svg('path', { d: 'M-17,0 Q-21,-20 -11,-32 L-6,-36 L6,-36 L11,-32 Q21,-20 17,0 Z', fill: col, stroke: '#5b4630', 'stroke-width': 2 }));
      grp.appendChild(svg('path', { d: 'M-7,-34 L7,-34', stroke: '#5b4630', 'stroke-width': 3 }));
      const t = svg('text', { x: 0, y: -11, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#2b1d07' });
      if (opts.letter) { t.setAttribute('font-size', 12); t.textContent = it.kind === 'rye' ? 'rye' : 'oats'; }
      else t.textContent = it.known ? it.v : '?';
      grp.appendChild(t);
    }
    if (opts.click) { grp.style.cursor = 'pointer'; grp.addEventListener('click', opts.click); grp.setAttribute('role', 'button'); grp.setAttribute('tabindex', '0'); grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.click(); } }); }
    g.appendChild(grp);
  }

  function drawScale(container, left, right, opts) {
    const W_ = 640, H = 270;
    const s = svg('svg', { viewBox: `0 0 ${W_} ${H}`, width: '100%', role: 'img', 'aria-label': opts.label || 'A balance scale' });
    const diff = sum(left) - sum(right);
    const ang = Math.max(-12, Math.min(12, diff * 2.2)) * Math.PI / 180;
    const cx = 320, cy = 80, half = 210;
    const lx = cx - half * Math.cos(ang), ly = cy + half * Math.sin(ang);
    const rx = cx + half * Math.cos(ang), ry = cy - half * Math.sin(ang);
    s.appendChild(svg('path', { d: `M${cx - 40},${H - 8} L${cx + 40},${H - 8} L${cx + 8},${cy} L${cx - 8},${cy} Z`, fill: 'var(--soft)', stroke: 'var(--ink2)', 'stroke-width': 2 }));
    s.appendChild(svg('line', { x1: lx, y1: ly, x2: rx, y2: ry, stroke: 'var(--ink2)', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    s.appendChild(svg('circle', { cx, cy, r: 7, fill: 'var(--ink2)' }));
    [[lx, ly, left, 'left'], [rx, ry, right, 'right']].forEach(([px, py, items, side]) => {
      const panY = py + 110;
      s.appendChild(svg('line', { x1: px, y1: py, x2: px - 80, y2: panY, stroke: 'var(--line)', 'stroke-width': 1.5 }));
      s.appendChild(svg('line', { x1: px, y1: py, x2: px + 80, y2: panY, stroke: 'var(--line)', 'stroke-width': 1.5 }));
      s.appendChild(svg('path', { d: `M${px - 95},${panY} Q${px},${panY + 22} ${px + 95},${panY} Z`, fill: 'var(--soft)', stroke: 'var(--ink2)', 'stroke-width': 2 }));
      const g = svg('g', {}); s.appendChild(g);
      const n = items.length, per = Math.min(n, 5);
      items.forEach((it, i) => {
        const row = Math.floor(i / 5), col = i % 5, inRow = Math.min(per, n - row * 5);
        const x = px + (col - (inRow - 1) / 2) * 36, y = panY - 2 - row * 40;
        drawItem(g, it, x, y, { click: opts.onItem ? () => opts.onItem(side, i) : null, selected: opts.selected && opts.selected.side === side && opts.selected.i === i, letter: opts.letters });
      });
      if (opts.panClick) {
        const hit = svg('rect', { x: px - 100, y: panY - 90, width: 200, height: 115, fill: 'transparent' });
        hit.style.cursor = 'pointer'; hit.addEventListener('click', () => opts.panClick(side));
        g.insertBefore(hit, g.firstChild);
      }
    });
    container.appendChild(s);
  }

  function answerBox(label, onCheck) {
    const input = el('input', { type: 'number', inputmode: 'numeric', min: '0', max: '99', style: 'width:5em;font:inherit;padding:6px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)', 'aria-label': label });
    const box = el('div', { class: 'answer', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px' }, [
      el('label', { text: label }), input,
      el('button', { type: 'button', class: 'btn solid', text: 'Check', onclick: () => onCheck(Number(input.value)) })
    ]);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') onCheck(Number(input.value)); });
    return { box, input };
  }

  function setup(L, play, api) {
    // ---- two scales, two kinds ----
    if (L.ask === 'two') {
      L.pair.forEach((sc, k) => {
        const holder = el('div', { style: 'max-width:640px;margin:0 auto 6px' });
        holder.appendChild(el('p', { text: 'Scale ' + (k + 1), style: 'margin:0;color:var(--muted);font-size:15px' }));
        drawScale(holder, sc.left, sc.right, { letters: true, label: 'Scale ' + (k + 1) });
        play.appendChild(holder);
      });
      const oats = L.pair[0].left.concat(L.pair[1].left).find((it) => it.kind === 'oats').v;
      const rye = L.pair[0].left.concat(L.pair[1].left).find((it) => it.kind === 'rye').v;
      const a = answerBox('A sack of oats weighs', () => {});
      const b = answerBox('A sack of rye weighs', () => {});
      const check = () => {
        const ok1 = Number(a.input.value) === oats, ok2 = Number(b.input.value) === rye;
        if (ok1 && ok2) { api.status('Both right. Oats ' + oats + ', rye ' + rye + '.'); api.solved('You solved two unknowns at once, which is real algebra.'); }
        else api.status((ok1 ? 'Oats is right. ' : '') + (ok2 ? 'Rye is right. ' : '') + 'Check against both scales: each must still balance.');
      };
      a.box.querySelector('button').remove(); b.box.querySelector('.btn').onclick = check;
      a.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      b.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      play.appendChild(a.box); play.appendChild(b.box);
      api.status('Both scales hang level. Use them to find the weight of each kind of sack.');
      api.hint(L.hint);
      return;
    }

    // ---- one scale ----
    let left = L.left.map((x) => ({ ...x, fixed: true }));
    let right = (L.right || []).map((x) => ({ ...x, fixed: true }));
    let tray = L.tray.map((v, i) => ({ k: 'w', v, id: i }));
    let side = 'right';
    let selected = null;
    const history = [];
    const scaleBox = el('div');
    const trayBox = el('div', { style: 'margin-top:8px' });
    const answerHolder = el('div');
    play.appendChild(scaleBox); play.appendChild(trayBox); play.appendChild(answerHolder);
    let answered = false;

    const mystery = left.concat(right).some((it) => it.k === 'sack' && !it.known);
    const sackW = (left.concat(right).find((it) => it.k === 'sack') || {}).v;

    function balanced() { return sum(left) === sum(right); }
    function placedAny() { return left.some((x) => !x.fixed) || right.some((x) => !x.fixed); }

    function describe() {
      const d = sum(left) - sum(right);
      if (L.ask === 'strip') return 'The scale is level. Take the same thing off each side.';
      if (d === 0) return placedAny() ? 'Level!' : '';
      const heavier = d > 0 ? 'left' : 'right';
      if (!mystery) return `Left ${sum(left)}, right ${sum(right)}. The ${heavier} side is heavier by ${Math.abs(d)}.`;
      return `The ${heavier} side is heavier. Right pan holds ${sum(right.filter((x) => x.k === 'w'))}.`;
    }

    function stripDone() {
      const kinds = (arr) => new Set(arr.map((x) => x.k));
      const onlySacks = (arr) => arr.length > 0 && arr.every((x) => x.k === 'sack');
      const onlyW = (arr) => arr.length > 0 && arr.every((x) => x.k === 'w');
      return (onlySacks(left) && onlyW(right)) || (onlySacks(right) && onlyW(left)) ? true : (kinds(left).size && false);
    }

    function render() {
      scaleBox.innerHTML = '';
      drawScale(scaleBox, left, right, {
        selected,
        onItem: (s, i) => clickItem(s, i),
        panClick: L.sides === 'both' ? (s) => { side = s; render(); } : null
      });
      trayBox.innerHTML = '';
      if (L.sides === 'both') {
        trayBox.appendChild(el('div', { style: 'display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap' }, [
          el('span', { text: 'Put weights on:', style: 'color:var(--muted);font-size:15px' }),
          el('button', { type: 'button', class: 'btn' + (side === 'left' ? ' solid' : ''), text: 'Left pan', onclick: () => { side = 'left'; render(); } }),
          el('button', { type: 'button', class: 'btn' + (side === 'right' ? ' solid' : ''), text: 'Right pan', onclick: () => { side = 'right'; render(); } })
        ]));
      }
      if (tray.length || L.tray.length) {
        const row = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap', 'aria-label': 'Weights you can use' });
        tray.forEach((t) => row.appendChild(el('button', { type: 'button', class: 'btn', text: '⚖ ' + t.v, onclick: () => place(t) })));
        if (!tray.length) row.appendChild(el('span', { text: 'All weights are on the scale. Tap a weight on a pan to take it off.', style: 'color:var(--muted);font-size:15px' }));
        trayBox.appendChild(row);
      }
      api.status(describe());
      maybeAsk();
    }

    function place(t) {
      if (answered) return;
      history.push(snapshot());
      tray = tray.filter((x) => x !== t);
      (side === 'left' ? left : right).push({ k: 'w', v: t.v, id: t.id });
      render();
      if (!L.ask && balanced() && placedAny()) api.solved('The scale hangs level.');
    }

    function snapshot() { return { left: left.slice(), right: right.slice(), tray: tray.slice() }; }

    function clickItem(s, i) {
      if (answered) return;
      const arr = s === 'left' ? left : right;
      const it = arr[i];
      if (L.ask === 'strip') {
        if (!selected || selected.side === s) { selected = { side: s, i }; render(); api.status('Now tap the same thing on the other side.'); return; }
        const other = (selected.side === 'left' ? left : right)[selected.i];
        const same = other.k === it.k && other.v === it.v;
        if (!same) { selected = null; render(); api.status('Those are not the same, so taking them off would tip the scale.'); return; }
        history.push(snapshot());
        if (s === 'left') { left.splice(i, 1); right.splice(selected.i, 1); } else { right.splice(i, 1); left.splice(selected.i, 1); }
        selected = null;
        render();
        return;
      }
      if (it.fixed) return;
      history.push(snapshot());
      arr.splice(i, 1);
      tray.push({ k: 'w', v: it.v, id: it.id });
      tray.sort((a, b) => a.v - b.v);
      render();
    }

    function maybeAsk() {
      answerHolder.innerHTML = '';
      if (answered || !L.ask) return;
      let ready = false;
      if (L.ask === 'sack') ready = balanced() && placedAny();
      if (L.ask === 'strip') ready = stripDone();
      if (!ready) return;
      const a = answerBox('One sack weighs', (n) => {
        if (n === sackW) { answered = true; api.solved(L.ask === 'strip' ? 'Taking the same off both sides kept it level, and left the answer standing alone.' : 'You found a hidden number by balancing.'); a.input.disabled = true; }
        else api.status('Not quite. The scale is level; work out what the sacks must weigh to match the other side.');
      });
      answerHolder.appendChild(a.box);
      setTimeout(() => a.input.focus(), 30);
    }

    api.tool('Undo', () => { if (!history.length || answered) return; const h = history.pop(); left = h.left; right = h.right; tray = h.tray; selected = null; render(); });
    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    render();
  }

  MG.start({ id: 'balance', levels: LEVELS, setup });
})();
