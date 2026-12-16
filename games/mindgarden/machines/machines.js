/*
  Number Machines: the clockmaker's brass machines take a number in and hand one back.
  Feed it numbers, keep a record, then predict what it will do. Each stage makes the hidden rule harder:
  adding, multiplying, two steps, two machines in a row, working backward, and a number times itself.
*/
(function () {
  'use strict';
  const { el } = MG;
  const LEVELS = [
    { stage: 'Adding machines', rule: 'Feed the machine a number from 0 to 12 and see what comes out. When you know its rule, say what it will give for the numbers below.', f: (n) => n + 3, ask: [10, 25, 100], hint: 'Try 1, then 2, then 3. How much bigger is each answer?' },
    { stage: 'Adding machines', rule: 'This one takes away. It will not take numbers that are too small.', f: (n) => n - 4, min: 4, ask: [10, 30, 104], hint: 'Feed it 10 and 11. How much smaller is what comes out?' },

    { stage: 'Times machines', rule: 'A new kind: this machine multiplies.', f: (n) => n * 2, ask: [7, 15, 50], hint: 'Feed it 1, 2, 3, 4. Each answer goes up by the same amount. What amount?' },
    { stage: 'Times machines', rule: 'Another times machine.', f: (n) => n * 5, ask: [6, 11, 20], hint: 'Feed it 1. Then 2. The machine adds the same step each time the number goes up by one.' },

    { stage: 'Two steps', rule: 'Now the machine does two things: it multiplies, then adds or takes away.', f: (n) => n * 2 + 1, ask: [5, 10, 30], hint: 'Feed it 0 first. That shows what it adds. Then feed it 1, 2, 3 to see the step.' },
    { stage: 'Two steps', rule: 'Two steps again.', f: (n) => n * 3 - 1, min: 1, ask: [4, 10, 20], hint: 'Each time the number goes up by one, the answer goes up by 3. Where does it start?' },
    { stage: 'Two steps', rule: 'Two steps, bigger numbers.', f: (n) => n * 4 + 3, ask: [5, 12, 25], hint: 'Feed it 0, then 1. The difference is the times step.' },

    { stage: 'Machines in a row', rule: 'Two machines are joined. The first one adds 2; you can see that. The second is hidden. Find what comes out at the end.', f: (n) => (n + 2) * 3, chain: '+2', ask: [4, 8, 18], hint: 'Whatever comes out of the first machine goes into the second. 1 becomes 3, then what?' },

    { stage: 'Working backward', rule: 'Learn the machine, then work backward: what number went in?', f: (n) => n * 2 + 3, back: [27, 53], hint: 'If the machine doubles and adds 3, then to go back, take away 3 and halve.' },
    { stage: 'Working backward', rule: 'Work backward again.', f: (n) => n * 3 - 4, min: 2, back: [41, 86], hint: 'Undo the steps in the reverse order: add 4 back, then divide by 3.' },

    { stage: 'A number times itself', rule: 'This machine does not add the same step each time. Look at how the steps grow.', f: (n) => n * n, ask: [6, 10, 12], hint: '1 gives 1, 2 gives 4, 3 gives 9. Each number is multiplied by itself.' },
    { stage: 'A number times itself', rule: 'Times itself, then something more.', f: (n) => n * n + 1, ask: [5, 9, 20], hint: 'Compare with the last machine: every answer is just a little more.' }
  ];

  function setup(L, play, api) {
    const fed = [];
    const machine = el('div', { style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px' });
    const input = el('input', { type: 'number', min: String(L.min || 0), max: '12', inputmode: 'numeric', 'aria-label': 'Number to feed in', style: 'width:6em;font:inherit;padding:8px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)' });
    const out = el('div', { 'aria-live': 'polite', style: 'min-width:5em;padding:10px 16px;border-radius:12px;background:#3a3226;color:#f3e2b5;font:700 26px/1 Georgia,serif;text-align:center', text: '–' });
    const feed = () => {
      const n = Number(input.value);
      if (input.value === '' || !Number.isInteger(n) || n < 0) { api.status('Feed it a whole number.'); return; }
      if (n > 12) { api.status('The dial on this machine only goes up to 12. Bigger numbers you will have to work out.'); return; }
      if (L.ask && L.ask.includes(n)) { api.status('That is one of the questions. Work it out from your record instead.'); return; }
      if (L.min && n < L.min) { out.textContent = 'jam'; api.status('That number is too small for this machine. It jams.'); return; }
      const r = L.f(n);
      out.textContent = r;
      if (!fed.some((x) => x[0] === n)) { fed.push([n, r]); fed.sort((a, b) => a[0] - b[0]); }
      drawLog();
      api.status('');
      input.select();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') feed(); });
    machine.appendChild(el('span', { text: 'In', style: 'color:var(--muted)' }));
    machine.appendChild(input);
    machine.appendChild(el('button', { type: 'button', class: 'btn solid', text: 'Feed it', onclick: feed }));
    if (L.chain) machine.appendChild(el('span', { text: '→ ' + L.chain + ' → ? →', style: 'font-family:Georgia,serif;font-size:20px' }));
    else machine.appendChild(el('span', { text: '→ ⚙ →', style: 'font-size:22px' }));
    machine.appendChild(out);
    play.appendChild(machine);

    const log = el('table', { style: 'border-collapse:collapse;margin:6px 0 16px;font-size:17px' });
    play.appendChild(el('p', { text: 'Your record', style: 'margin:0;color:var(--muted);font-size:15px' }));
    play.appendChild(log);
    function drawLog() {
      log.innerHTML = '';
      const rows = [['In', ...fed.map((x) => x[0])], ['Out', ...fed.map((x) => x[1])]];
      rows.forEach((r) => log.appendChild(el('tr', {}, r.map((v, i) => el(i ? 'td' : 'th', { text: String(v), style: 'border:1px solid var(--line);padding:4px 10px;text-align:center;' + (i ? '' : 'color:var(--muted);font-weight:400') })))));
      if (!fed.length) log.appendChild(el('tr', {}, [el('td', { text: 'Nothing fed in yet.', style: 'color:var(--muted);padding:4px 0' })]));
    }
    drawLog();

    const qs = el('div', { style: 'display:grid;gap:8px;max-width:420px' });
    const inputs = [];
    const items = L.back ? L.back.map((v) => ({ text: `What went in to give ${v}?`, ans: (() => { for (let n = 0; n < 1000; n++) if (L.f(n) === v) return n; return -1; })() }))
                         : L.ask.map((n) => ({ text: `What comes out for ${n}?`, ans: L.f(n) }));
    items.forEach((q) => {
      const i = el('input', { type: 'number', inputmode: 'numeric', 'aria-label': q.text, style: 'width:6em;font:inherit;padding:6px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)' });
      inputs.push(i);
      qs.appendChild(el('label', { style: 'display:flex;justify-content:space-between;align-items:center;gap:12px' }, [el('span', { text: q.text }), i]));
    });
    play.appendChild(el('p', { text: L.back ? 'Work backward' : 'Predict', style: 'margin:6px 0 4px;font-family:Georgia,serif;font-size:21px' }));
    play.appendChild(qs);
    const check = () => {
      const right = items.map((q, k) => Number(inputs[k].value) === q.ans && inputs[k].value !== '');
      right.forEach((ok, k) => { inputs[k].style.borderColor = inputs[k].value === '' ? '' : ok ? 'var(--green)' : 'var(--brick)'; });
      if (right.every(Boolean)) api.solved(L.back ? 'You ran the machine backward.' : 'You found the hidden rule.');
      else api.status(`${right.filter(Boolean).length} of ${items.length} right. Check the wrong ones against your record.`);
    };
    inputs.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); }));
    play.appendChild(el('div', { style: 'margin-top:12px' }, [el('button', { type: 'button', class: 'btn solid', text: 'Check', onclick: check })]));

    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    window.MGT = { L, items };
  }

  MG.start({ id: 'machines', levels: LEVELS, setup });
})();
