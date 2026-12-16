/*
  Waterworks: the mill pond feeds the village gardens through ditches and wooden gates.
  At each gate you choose how much water goes down each ditch. The fields need exactly their share.
  Stages add gates in a row, leaky ditches, three-way gates, and a dry year with not enough to go round.
*/
(function () {
  'use strict';
  const { el } = MG;
  // F: a field; S: a gate with ditches leading on; D: a ditch with a leak
  const F = (name, need) => ({ field: name, need });
  const S = (...kids) => ({ split: kids.map((k) => (k.to ? k : { to: k, leak: 0 })) });
  const D = (leak, to) => ({ to, leak });

  const LEVELS = [
    { stage: 'One gate', rule: 'The mill pond lets out water. Set the gate so each field gets exactly what it needs. Too much drowns the seedlings; too little and they wilt.', src: 10, tree: S(F('Beans', 6), F('Squash', 4)), hint: 'Whatever does not go to the beans goes on to the squash.' },
    { stage: 'One gate', rule: 'Another gate, more water.', src: 13, tree: S(F('Oats', 5), F('Barley', 8)), hint: 'The oats need 5. Send 5 that way and see what is left.' },

    { stage: 'Gates in a row', rule: 'Now one ditch leads to a second gate. That gate has to get enough for both fields behind it.', src: 12, tree: S(F('Beans', 3), S(F('Corn', 5), F('Peas', 4))), hint: 'Gate B feeds corn and peas. How much must reach gate B?' },
    { stage: 'Gates in a row', rule: 'Two gates behind the first one.', src: 18, tree: S(S(F('Kale', 4), F('Leeks', 3)), S(F('Onions', 6), F('Garlic', 5))), hint: 'Work from the fields back toward the pond. Add up what each gate needs.' },
    { stage: 'Gates in a row', rule: 'A long line of gates.', src: 15, tree: S(F('Carrots', 2), S(F('Beets', 3), S(F('Turnips', 4), F('Parsnips', 6)))), hint: 'Start at the far end: gate C needs turnips plus parsnips.' },

    { stage: 'Leaky ditches', rule: 'New: some ditches are old and leak. A ditch marked “leaks 2” loses 2 on the way, so you must send more.', src: 12, tree: S(D(2, F('Beans', 5)), F('Squash', 5)), hint: 'Beans need 5 to arrive, and 2 leak out. How much must you send?' },
    { stage: 'Leaky ditches', rule: 'Leaks before a gate count too.', src: 15, tree: S(D(1, S(F('Corn', 4), D(2, F('Peas', 3)))), D(1, F('Oats', 4))), hint: 'Peas need 3 + 2 for the leak. Gate B needs corn plus that. Then add the leak before gate B.' },

    { stage: 'Three ways', rule: 'New: this gate sends water three ways.', src: 14, tree: S(F('Beans', 3), F('Corn', 6), F('Squash', 5)), hint: 'Set the first two ditches. The third gets whatever is left.' },
    { stage: 'Three ways', rule: 'Three ways, leaks and a second gate.', src: 20, tree: S(D(1, F('Hops', 4)), S(F('Rye', 3), F('Wheat', 5), D(2, F('Flax', 2))), F('Clover', 3)), hint: 'Gate B needs rye + wheat + flax + flax’s leak.' },

    { stage: 'The dry year', rule: 'New: a dry summer. There is not enough water for every field. A field counts if it gets at least what it needs. Water as many fields as you can.', src: 10, dry: true, tree: S(F('Beans', 6), F('Corn', 3), F('Squash', 4)), hint: 'The thirstiest field costs the most. Which fields together fit in 10?' },
    { stage: 'The dry year', rule: 'Leaks make some fields cost more than they look.', src: 13, dry: true, tree: S(D(3, F('Kale', 3)), S(F('Leeks', 4), F('Onions', 2)), D(1, F('Garlic', 4))), hint: 'Kale needs 3, but its ditch leaks 3, so kale really costs 6.' },
    { stage: 'The dry year', rule: 'Everything at once: gates in a row, leaks and three ways, in a dry year.', src: 16, dry: true, tree: S(D(2, S(F('Corn', 3), F('Peas', 2), D(1, F('Beans', 3)))), F('Squash', 6), D(1, S(F('Melons', 5), F('Herbs', 1)))), hint: 'Count what each field really costs from the pond, leaks included, then pick the cheapest ones.' }
  ];

  function setup(L, play, api) {
    // number the gates A, B, C... and list the fields, in order down the page
    const gates = [], fields = [];
    (function walk(n) {
      if (n.split) { n.id = String.fromCharCode(65 + gates.length); gates.push(n); n.split.forEach((e) => walk(e.to)); }
      else fields.push(n);
    })(L.tree);
    // every gate starts sending all its water down the last ditch
    gates.forEach((g) => { g.amt = g.split.map(() => 0); });

    function flow() {
      // send the water down from the pond and see what each field gets
      fields.forEach((f) => { f.got = 0; });
      (function pour(n, w) {
        if (n.field) { n.got = w; return; }
        n.inflow = w;
        let rest = w;
        n.split.forEach((e, k) => {
          const last = k === n.split.length - 1;
          const send = last ? rest : Math.min(n.amt[k], rest);
          if (!last) { n.amt[k] = send; rest -= send; }
          e.sent = send;
          e.arrives = Math.max(0, send - e.leak);
          pour(e.to, e.arrives);
        });
      })(L.tree, L.src);
    }

    function nameOf(n) { return n.field ? n.field : 'gate ' + n.id; }

    // --- the drawing ---
    const svgBox = el('div', { style: 'overflow-x:auto' });
    play.appendChild(svgBox);
    const controls = el('div', { style: 'display:grid;gap:10px;margin-top:14px' });
    play.appendChild(controls);

    function depthOf(n) { return n.field ? 0 : 1 + Math.max(...n.split.map((e) => depthOf(e.to))); }
    const depth = depthOf(L.tree);
    const colW = 150, rowH = 62, top = 30;
    function layout() {
      let leaf = 0;
      (function pos(n, d) {
        n.x = 110 + d * colW;
        if (n.field) { n.y = top + leaf * rowH; leaf++; return; }
        n.split.forEach((e) => pos(e.to, d + 1));
        n.y = (n.split[0].to.y + n.split[n.split.length - 1].to.y) / 2;
      })(L.tree, 0);
      // fields line up on the right
      fields.forEach((f) => { f.x = 110 + depth * colW; });
      return top + leaf * rowH;
    }
    const H = layout() + 4;
    const W = 110 + depth * colW + 150;

    function draw() {
      const ink = '#2b2a26', water = '#3d7ea6';
      let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;min-width:${Math.min(W, 520)}px" role="img" aria-label="The ditches from the mill pond to the fields">`;
      // the pond
      s += `<ellipse cx="44" cy="${L.tree.y}" rx="38" ry="24" fill="#cfe3ee" stroke="${ink}" stroke-width="1.5"/>`;
      s += `<text x="44" y="${L.tree.y - 2}" text-anchor="middle" font-size="12" fill="${ink}">Mill pond</text>`;
      s += `<text x="44" y="${L.tree.y + 14}" text-anchor="middle" font-size="15" font-weight="700" fill="${water}">${L.src}</text>`;
      s += `<line x1="82" y1="${L.tree.y}" x2="${L.tree.x - 14}" y2="${L.tree.y}" stroke="${water}" stroke-width="5" stroke-linecap="round"/>`;
      gates.forEach((g) => {
        g.split.forEach((e) => {
          const t = e.to, x2 = t.field ? t.x - 4 : t.x - 14;
          const midx = (g.x + x2) / 2;
          const wide = Math.max(1.5, Math.min(9, 1.5 + e.sent * 0.6));
          s += `<path d="M${g.x + 14} ${g.y} C${midx} ${g.y} ${midx} ${t.y} ${x2} ${t.y}" fill="none" stroke="${e.sent ? water : '#bbb'}" stroke-width="${wide}" stroke-linecap="round"/>`;
          const lx = x2 - 40, ly = t.y - 9;
          s += `<text x="${lx}" y="${ly}" font-size="14" font-weight="700" fill="${water}">${e.sent}</text>`;
          if (e.leak) s += `<text x="${lx}" y="${t.y + 19}" font-size="12" fill="#9a4a2e">leaks ${e.leak}</text>`;
        });
        s += `<circle cx="${g.x}" cy="${g.y}" r="14" fill="#e9dcc0" stroke="${ink}" stroke-width="1.5"/><text x="${g.x}" y="${g.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}">${g.id}</text>`;
      });
      fields.forEach((f) => {
        const ok = L.dry ? f.got >= f.need : f.got === f.need;
        const over = !L.dry && f.got > f.need;
        const fill = ok ? '#d6ead4' : over ? '#f3d6cc' : '#f4efe2';
        s += `<rect x="${f.x}" y="${f.y - 22}" width="140" height="44" rx="8" fill="${fill}" stroke="${ink}" stroke-width="1.2"/>`;
        s += `<text x="${f.x + 10}" y="${f.y - 4}" font-size="14" font-weight="700" fill="${ink}">${f.field}</text>`;
        s += `<text x="${f.x + 10}" y="${f.y + 14}" font-size="13" fill="${ink}">gets ${f.got} · needs ${f.need}</text>`;
      });
      s += '</svg>';
      svgBox.innerHTML = s;
    }

    function stepper(g, k) {
      const val = el('b', { text: String(g.amt[k]), style: 'min-width:2em;text-align:center;display:inline-block;font-size:18px' });
      const minus = el('button', { type: 'button', class: 'btn', text: '−', 'aria-label': `Gate ${g.id}: less to ${nameOf(g.split[k].to)}`, onclick: () => { if (g.amt[k] > 0) { g.amt[k]--; update(); } } });
      const plus = el('button', { type: 'button', class: 'btn', text: '+', 'aria-label': `Gate ${g.id}: more to ${nameOf(g.split[k].to)}`, onclick: () => { g.amt[k]++; update(); } });
      return { row: el('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, [el('span', { text: 'to ' + nameOf(g.split[k].to) }), minus, val, plus]), val, minus, plus };
    }
    const steppers = [];
    gates.forEach((g) => {
      const row = el('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;border:1px solid var(--line);border-radius:12px' });
      row.appendChild(el('b', { text: 'Gate ' + g.id, style: 'font-family:Georgia,serif;font-size:18px;margin-right:8px' }));
      g.split.forEach((e, k) => {
        if (k < g.split.length - 1) { const st = stepper(g, k); steppers.push([g, k, st]); row.appendChild(st.row); }
        else { const rest = el('span', { style: 'color:var(--muted)' }); g.restLabel = rest; row.appendChild(rest); }
      });
      controls.appendChild(row);
    });

    function bestDry() {
      // the most fields that can be watered: try every way of choosing fields
      // brute force on the gate settings is small enough here
      let best = 0;
      const saved = gates.map((g) => g.amt.slice());
      (function tryGate(gi) {
        if (gi === gates.length) {
          flow();
          best = Math.max(best, fields.filter((f) => f.got >= f.need).length);
          return;
        }
        const g = gates[gi];
        (function tryK(k) {
          if (k === g.split.length - 1) { tryGate(gi + 1); return; }
          for (let v = 0; v <= L.src; v++) { g.amt[k] = v; tryK(k + 1); }
        })(0);
      })(0);
      gates.forEach((g, i) => { g.amt = saved[i]; });
      return best;
    }
    const target = L.dry ? bestDry() : fields.length;

    function update() {
      flow();
      draw();
      steppers.forEach(([g, k, st]) => {
        st.val.textContent = String(g.amt[k]);
        st.minus.disabled = g.amt[k] <= 0;
        const used = g.amt.slice(0, -1).reduce((a, b) => a + b, 0);
        st.plus.disabled = used >= g.inflow;
      });
      gates.forEach((g) => { g.restLabel.textContent = `the rest, ${g.split[g.split.length - 1].sent}, goes to ${nameOf(g.split[g.split.length - 1].to)}`; });
      const good = fields.filter((f) => (L.dry ? f.got >= f.need : f.got === f.need)).length;
      if (L.dry) {
        api.status(`Fields watered: ${good}. In this dry year it can be done for ${target}.`);
        if (good >= target) api.solved(`${good} fields watered with only ${L.src} to share.`);
      } else {
        const drowned = fields.filter((f) => f.got > f.need).map((f) => f.field);
        api.status(drowned.length ? `Too much water for the ${drowned.join(' and the ').toLowerCase()}.` : `${good} of ${fields.length} fields have just what they need.`);
        if (good === fields.length) api.solved('Every field has just what it needs.');
      }
    }
    update();
    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    window.MGT = { L, gates, fields, target };
  }

  MG.start({ id: 'waterworks', levels: LEVELS, setup });
})();
