/*
  Seed Count: in the seed keeper's shed, sacks hold speckled beans and white beans mixed together.
  Reach in without looking and you pull one out. How likely is speckled?
  Stages: look in the sack; how many out of how many; which sack is better; the closed sack; two sacks at once; at least one.
*/
(function () {
  'use strict';
  const { el } = MG;
  const sack = (s, w) => ({ s, w });
  const LEVELS = [
    { stage: 'Look in the sack', type: 'compare', rule: 'Reach into a sack without looking and pull out one bean. For each sack, which are you more likely to pull out?', sacks: [sack(3, 5), sack(6, 2), sack(4, 4)], hint: 'Count each kind. The kind there is more of is more likely.' },
    { stage: 'Look in the sack', type: 'compare', rule: 'Bigger sacks, same question.', sacks: [sack(7, 9), sack(10, 10), sack(12, 5)], hint: 'Count carefully. It helps to count one kind and then the other.' },

    { stage: 'How many out of how many', type: 'fraction', rule: 'New: say how likely. If 3 of the 8 beans are speckled, the chance of speckled is 3 out of 8.', sacks: [sack(3, 5)], hint: 'The first number is the speckled beans. The second is all the beans in the sack.' },
    { stage: 'How many out of how many', type: 'fraction', rule: 'Two sacks. Any right way of writing it counts: 6 out of 12 is the same chance as 1 out of 2.', sacks: [sack(2, 3), sack(6, 6)], hint: 'All the beans is speckled plus white.' },

    { stage: 'Which sack is better', type: 'better', rule: 'New: you want a speckled bean. You may reach into sack A or sack B. Which gives you the better chance, or are they the same?', pairs: [[sack(3, 2), sack(5, 5)], [sack(2, 6), sack(1, 3)], [sack(4, 1), sack(7, 3)]], hint: 'More speckled beans is not enough. Compare speckled to the whole sack: 3 out of 5 against 5 out of 10.' },
    { stage: 'Which sack is better', type: 'better', rule: 'Closer this time.', pairs: [[sack(3, 1), sack(5, 2)], [sack(2, 3), sack(4, 6)], [sack(5, 1), sack(9, 2)]], hint: 'Try making the sacks the same size in your head. 3 out of 4 is like 15 out of 20; 5 out of 7 is about 14 out of 20.' },

    { stage: 'The closed sack', type: 'closed', rule: 'New: the sack is tied shut, and it is one of these three. Pull a bean, look, and put it back. Do it many times, then say which sack it is.', options: [2, 5, 8], min: 10, hint: 'If about half your beans are speckled, which sack is most like that?' },
    { stage: 'The closed sack', type: 'closed', rule: 'The three sacks are closer together now. You will need more pulls to be sure.', options: [3, 5, 7], min: 30, hint: 'A few pulls can fool you. The more you pull, the closer your count gets to what is really in the sack.' },

    { stage: 'Two sacks at once', type: 'pairs', rule: 'New: pull one bean from sack A and one from sack B. Every pair is equally likely. Tap every pair that is speckled and speckled, then say the chance.', A: ['s', 'w'], B: ['s', 'w', 'w'], want: 'both', hint: 'Each bean in A can go with each bean in B. 2 times 3 makes 6 pairs.' },
    { stage: 'Two sacks at once', type: 'pairs', rule: 'Two sacks, more beans.', A: ['s', 's', 'w'], B: ['s', 'w'], want: 'both', hint: 'Count the pairs where both beans are speckled.' },

    { stage: 'At least one', type: 'pairs', rule: 'New: now you only need at least one speckled bean from the two pulls. Tap every pair with at least one speckled, then say the chance.', A: ['s', 'w', 'w'], B: ['s', 'w'], want: 'one', hint: 'A pair counts if either bean is speckled, or both.' },
    { stage: 'At least one', type: 'pairs', rule: 'At least one speckled, from bigger sacks.', A: ['s', 'w', 'w'], B: ['s', 'w', 'w'], want: 'one', hint: 'It can be quicker to count the pairs with no speckled bean at all and take those away.' }
  ];

  const SPECK = '#b07a45', WHITE = '#f6f1e2', INK = '#2b2a26';
  function beanSVG(cx, cy, kind, r) {
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.72}" fill="${kind === 's' ? SPECK : WHITE}" stroke="${INK}" stroke-width="1"/>`;
    if (kind === 's') s += `<circle cx="${cx - r * 0.35}" cy="${cy - r * 0.15}" r="1.5" fill="#4a2e17"/><circle cx="${cx + r * 0.3}" cy="${cy + r * 0.2}" r="1.5" fill="#4a2e17"/><circle cx="${cx + r * 0.1}" cy="${cy - r * 0.35}" r="1.2" fill="#4a2e17"/>`;
    return s;
  }
  function sackSVG(sk, rnd, label) {
    // beans scattered in an open sack, in a mixed order
    const beans = [];
    for (let i = 0; i < sk.s; i++) beans.push('s');
    for (let i = 0; i < sk.w; i++) beans.push('w');
    for (let i = beans.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [beans[i], beans[j]] = [beans[j], beans[i]]; }
    const cols = 6, r = 10, W = 170, rows = Math.ceil(beans.length / cols), H = 46 + rows * 19 + 18;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}: ${sk.s} speckled and ${sk.w} white">`;
    s += `<path d="M20 30 Q14 ${H - 6} ${W / 2} ${H - 4} Q${W - 14} ${H - 6} ${W - 20} 30 Z" fill="#e6d6b4" stroke="${INK}" stroke-width="1.4"/>`;
    s += `<text x="${W / 2}" y="20" text-anchor="middle" font-size="15" font-family="Georgia,serif" fill="${INK}">${label}</text>`;
    beans.forEach((b, i) => { s += beanSVG(36 + (i % cols) * 20 + (Math.floor(i / cols) % 2) * 6, 46 + Math.floor(i / cols) * 19, b, r); });
    return s + '</svg>';
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  function sameFrac(a, b, c, d) { return b > 0 && d > 0 && a * d === b * c; }
  const pick = (labels, onPick) => {
    const box = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px', role: 'group' });
    const btns = labels.map((t, k) => el('button', { type: 'button', class: 'btn', text: t, 'aria-pressed': 'false', onclick: () => { btns.forEach((b, j) => { b.classList.toggle('solid', j === k); b.setAttribute('aria-pressed', String(j === k)); }); onPick(k); } }));
    btns.forEach((b) => box.appendChild(b));
    return box;
  };
  const numIn = (label) => el('input', { type: 'number', min: '0', inputmode: 'numeric', 'aria-label': label, style: 'width:4.5em;font:inherit;padding:6px 8px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)' });

  function setup(L, play, api) {
    const rnd = api.rng;
    const row = el('div', { style: 'display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start' });
    play.appendChild(row);
    const checks = [];
    const checkBtn = el('button', { type: 'button', class: 'btn solid', text: 'Check' });
    const finish = (note) => {
      checkBtn.onclick = () => {
        const res = checks.map((c) => c());
        if (res.every(Boolean)) api.solved(note);
        else api.status(`${res.filter(Boolean).length} of ${res.length} right. Look again at the others.`);
      };
      play.appendChild(el('div', { style: 'margin-top:14px' }, [checkBtn]));
    };

    if (L.type === 'compare') {
      L.sacks.forEach((sk, i) => {
        const card = el('div', { style: 'display:grid;gap:8px;justify-items:start' });
        card.innerHTML = sackSVG(sk, rnd, 'Sack ' + (i + 1));
        let chose = -1;
        card.appendChild(pick(['Speckled', 'White', 'Even'], (k) => { chose = k; }));
        const ans = sk.s > sk.w ? 0 : sk.w > sk.s ? 1 : 2;
        checks.push(() => chose === ans);
        row.appendChild(card);
      });
      finish('You compared the beans in every sack.');
    }

    if (L.type === 'fraction') {
      L.sacks.forEach((sk, i) => {
        const card = el('div', { style: 'display:grid;gap:8px;justify-items:start' });
        card.innerHTML = sackSVG(sk, rnd, 'Sack ' + (i + 1));
        const a = numIn(`Sack ${i + 1}: speckled beans`), b = numIn(`Sack ${i + 1}: all the beans`);
        card.appendChild(el('label', { style: 'display:flex;gap:6px;align-items:center' }, [a, el('span', { text: 'out of' }), b]));
        checks.push(() => sameFrac(+a.value, +b.value, sk.s, sk.s + sk.w) && a.value !== '' && b.value !== '');
        row.appendChild(card);
      });
      finish('You can say how likely a speckled bean is.');
    }

    if (L.type === 'better') {
      row.style.display = 'grid';
      L.pairs.forEach(([A, B], i) => {
        const line = el('div', { style: 'display:flex;flex-wrap:wrap;gap:14px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:12px' });
        const a = el('div'), b = el('div');
        a.innerHTML = sackSVG(A, rnd, 'A'); b.innerHTML = sackSVG(B, rnd, 'B');
        line.appendChild(a); line.appendChild(b);
        let chose = -1;
        line.appendChild(el('div', { style: 'display:grid;gap:6px' }, [el('span', { text: `Pair ${i + 1}: better chance of speckled?` }), pick(['Sack A', 'Sack B', 'The same'], (k) => { chose = k; })]));
        const pa = A.s * (B.s + B.w), pb = B.s * (A.s + A.w);
        const ans = pa > pb ? 0 : pb > pa ? 1 : 2;
        checks.push(() => chose === ans);
        row.appendChild(line);
      });
      finish('You compared chances, not just counts.');
    }

    if (L.type === 'closed') {
      let truth = L.options[Math.floor(Math.random() * L.options.length)];
      const opts = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px' });
      L.options.forEach((n, k) => { const c = el('div'); c.innerHTML = sackSVG(sack(n, 10 - n), rnd, 'Sack ' + 'ABC'[k]); opts.appendChild(c); });
      play.insertBefore(opts, row);
      let s = 0, w = 0;
      const tally = el('p', { 'aria-live': 'polite', style: 'font-size:18px;margin:8px 0' });
      const shown = el('div', { style: 'display:flex;flex-wrap:wrap;gap:2px;max-width:640px;min-height:22px' });
      const pull = (times) => {
        for (let t = 0; t < times; t++) {
          const kind = Math.random() * 10 < truth ? 's' : 'w';
          if (kind === 's') s++; else w++;
          const b = el('span'); b.innerHTML = `<svg width="18" height="16" aria-hidden="true">${beanSVG(9, 8, kind, 7)}</svg>`; shown.appendChild(b);
        }
        while (shown.children.length > 120) shown.removeChild(shown.firstChild);
        tally.textContent = `Pulls: ${s + w}. Speckled: ${s}. White: ${w}.`;
      };
      tally.textContent = 'Pulls: 0.';
      row.appendChild(el('div', { style: 'display:grid;gap:8px;width:100%' }, [
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [
          el('button', { type: 'button', class: 'btn solid', text: 'Pull one bean', onclick: () => pull(1) }),
          el('button', { type: 'button', class: 'btn', text: 'Pull ten', onclick: () => pull(10) })]),
        tally, shown]));
      let chose = -1;
      play.appendChild(el('div', { style: 'display:grid;gap:6px;margin-top:10px' }, [el('span', { text: 'Which sack is it?' }), pick(['Sack A', 'Sack B', 'Sack C'], (k) => { chose = k; })]));
      checkBtn.onclick = () => {
        if (s + w < L.min) { api.status(`Pull at least ${L.min} times before you guess.`); return; }
        if (chose < 0) { api.status('Choose a sack first.'); return; }
        if (L.options[chose] === truth) api.solved(`It was sack ${'ABC'[chose]}, with ${truth} speckled beans out of 10. You found out by sampling.`);
        else {
          // a fresh tied sack, so a wrong guess cannot be fixed just by trying the others
          truth = L.options[Math.floor(Math.random() * L.options.length)];
          s = 0; w = 0; shown.innerHTML = ''; tally.textContent = 'Pulls: 0.';
          window.MGT.truth = truth;
          api.status('Not that one. The keeper ties up a new sack, one of the same three. Pull again, more times this time.');
        }
      };
      play.appendChild(el('div', { style: 'margin-top:14px' }, [checkBtn]));
      window.MGT = { L, truth };
    }

    if (L.type === 'pairs') {
      const show = el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap' });
      const a = el('div'), b = el('div');
      a.innerHTML = sackSVG(sack(L.A.filter((x) => x === 's').length, L.A.filter((x) => x === 'w').length), rnd, 'A');
      b.innerHTML = sackSVG(sack(L.B.filter((x) => x === 's').length, L.B.filter((x) => x === 'w').length), rnd, 'B');
      show.appendChild(a); show.appendChild(b); row.appendChild(show);
      // a grid of every pair: rows are beans from A, columns beans from B
      const grid = el('table', { style: 'border-collapse:collapse;margin-top:6px' });
      const head = el('tr', {}, [el('th', { text: 'A \\ B', style: 'font-weight:400;color:var(--muted);padding:4px 8px' })]);
      L.B.forEach((k) => { const th = el('th', { style: 'padding:4px' }); th.innerHTML = `<svg width="26" height="20" aria-label="${k === 's' ? 'speckled' : 'white'}">${beanSVG(13, 10, k, 9)}</svg>`; head.appendChild(th); });
      grid.appendChild(head);
      const marked = new Set();
      L.A.forEach((ka, i) => {
        const tr = el('tr');
        const th = el('th', { style: 'padding:4px' }); th.innerHTML = `<svg width="26" height="20" aria-label="${ka === 's' ? 'speckled' : 'white'}">${beanSVG(13, 10, ka, 9)}</svg>`; tr.appendChild(th);
        L.B.forEach((kb, j) => {
          const id = i + ',' + j;
          const cell = el('button', { type: 'button', class: 'pair', 'aria-pressed': 'false', 'aria-label': `A bean ${i + 1} (${ka === 's' ? 'speckled' : 'white'}) with B bean ${j + 1} (${kb === 's' ? 'speckled' : 'white'})`, style: 'width:62px;height:40px;border:1.5px solid var(--line);border-radius:8px;background:var(--surface);cursor:pointer' });
          cell.innerHTML = `<svg width="48" height="20" aria-hidden="true">${beanSVG(13, 10, ka, 8)}${beanSVG(35, 10, kb, 8)}</svg>`;
          cell.addEventListener('click', () => {
            if (marked.has(id)) marked.delete(id); else marked.add(id);
            cell.setAttribute('aria-pressed', String(marked.has(id)));
            cell.style.background = marked.has(id) ? '#d6ead4' : 'var(--surface)';
            cell.style.borderColor = marked.has(id) ? 'var(--green)' : 'var(--line)';
          });
          tr.appendChild(el('td', { style: 'padding:3px' }, [cell]));
        });
        grid.appendChild(tr);
      });
      row.appendChild(grid);
      const good = new Set();
      L.A.forEach((ka, i) => L.B.forEach((kb, j) => {
        const ok = L.want === 'both' ? ka === 's' && kb === 's' : ka === 's' || kb === 's';
        if (ok) good.add(i + ',' + j);
      }));
      const x = numIn('Pairs you want'), y = numIn('All the pairs');
      play.appendChild(el('label', { style: 'display:flex;gap:6px;align-items:center;margin-top:10px' }, [el('span', { text: 'The chance is' }), x, el('span', { text: 'out of' }), y]));
      checks.push(() => marked.size === good.size && [...good].every((g) => marked.has(g)));
      checks.push(() => x.value !== '' && y.value !== '' && sameFrac(+x.value, +y.value, good.size, L.A.length * L.B.length));
      finish(`${good.size} out of ${L.A.length * L.B.length}${gcd(good.size, L.A.length * L.B.length) > 1 ? ', the same as ' + good.size / gcd(good.size, L.A.length * L.B.length) + ' out of ' + L.A.length * L.B.length / gcd(good.size, L.A.length * L.B.length) : ''}.`);
      window.MGT = { L, good: [...good] };
    }

    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    if (!window.MGT || window.MGT.L !== L) window.MGT = { L };
  }

  MG.start({ id: 'seedcount', levels: LEVELS, setup });
})();
