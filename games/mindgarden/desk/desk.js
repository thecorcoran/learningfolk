/*
  The Customs Desk: ships tie up at the harbor and the captain brings papers to your desk.
  Check them against the harbor rules and decide: let the ship unload, or turn it away.
  Each stage adds a rule: a permit; the right ship and date; the hold matches the papers;
  the weights add up; the harbor seal is real; plants and seeds carry a garden tag.
*/
(function () {
  'use strict';
  const { el } = MG;
  const RULES = [
    { id: 'permit', text: 'Every ship needs a harbor permit.' },
    { id: 'dates', text: 'The permit must name this ship, and it must not be out of date.' },
    { id: 'hold', text: 'What the inspector found in the hold must match the cargo list: the same goods, the same number.' },
    { id: 'weight', text: 'The cargo list must add up: number × weight of each = total weight.' },
    { id: 'seal', text: 'The permit must carry the real harbor seal: an anchor with three stars.' },
    { id: 'tag', text: 'Plants and seeds must carry a garden inspector’s tag.' }
  ];
  const STAGES = ['Every ship needs a permit', 'The right ship, the right day', 'Look in the hold', 'The weights must add up', 'The harbor seal', 'Plants and seeds'];
  const LEVELS = [];
  STAGES.forEach((st, k) => {
    [0, 1].forEach((j) => LEVELS.push({
      stage: st, rules: k + 1, ships: j ? 6 : 5,
      rule: j ? 'A longer line of ships. Every rule still counts.' : (k ? 'New rule: ' : '') + RULES[k].text + (k ? ' The other rules still count.' : ' Look at each ship’s papers and decide.'),
      hint: [
        'Look for the permit card. No card, no unloading.',
        'Read the ship’s name on the permit, and compare the date with today’s date on the desk.',
        'Read the cargo list and the inspector’s slip side by side.',
        'Multiply: 12 sacks of 50 pounds is 600 pounds. Does the total match?',
        'Count the stars around the anchor on the desk seal and on the permit.',
        'Seed potatoes, apple trees and flax seed are plants and seeds. Do they have the green tag?'
      ][k]
    }));
  });

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const SHIPS = ['Heron', 'Osprey', 'Kingfisher', 'Curlew', 'Petrel', 'Sandpiper', 'Cormorant', 'Plover', 'Merganser', 'Tern', 'Guillemot', 'Loon'];
  const CAPTAINS = ['Capt. Olsen', 'Capt. Marsh', 'Capt. Delacroix', 'Capt. Hale', 'Capt. Brandt', 'Capt. Moreno', 'Capt. Lind', 'Capt. Ashby'];
  const PORTS = ['Victoria', 'Astoria', 'San Francisco', 'Port Townsend', 'Seattle', 'Honolulu', 'Nanaimo', 'Coos Bay'];
  const GOODS = [
    { item: 'flour', unit: 'sacks', each: 50 }, { item: 'salt cod', unit: 'barrels', each: 200 }, { item: 'nails', unit: 'kegs', each: 100 },
    { item: 'wool', unit: 'bales', each: 150 }, { item: 'coffee', unit: 'sacks', each: 130 }, { item: 'rope', unit: 'coils', each: 40 },
    { item: 'apple trees', unit: 'bundles', each: 20, plant: true }, { item: 'seed potatoes', unit: 'sacks', each: 60, plant: true }, { item: 'flax seed', unit: 'sacks', each: 50, plant: true }
  ];

  function makeShip(rnd, today, rules, fault) {
    const ri = (n) => Math.floor(rnd() * n);
    const g = GOODS[ri(GOODS.length)];
    const count = 3 + ri(14);
    const name = SHIPS[ri(SHIPS.length)];
    const s = {
      name, captain: CAPTAINS[ri(CAPTAINS.length)], from: PORTS[ri(PORTS.length)],
      cargo: { item: g.item, unit: g.unit, count, each: g.each, total: count * g.each, plant: !!g.plant },
      permit: { ship: name, until: today + 3 + ri(40), stars: 3, mark: 'anchor' },
      hold: { item: g.item, count },
      tag: true, fault
    };
    if (rules < 6) s.tag = false; // before the garden rule, no one carries tags
    if (fault === 'permit') { s.permit = null; s.why = 'The ship has no harbor permit.'; }
    if (fault === 'dates') {
      if (rnd() < 0.5) { let n2 = name; while (n2 === name) n2 = SHIPS[ri(SHIPS.length)]; s.permit.ship = n2; s.why = `The permit is for the ${n2}, not the ${name}.`; }
      else { s.permit.until = today - 1 - ri(20); s.why = 'The permit ran out before today.'; }
    }
    if (fault === 'hold') {
      if (rnd() < 0.5) { s.hold.count = count + (rnd() < 0.5 ? -1 : 1) * (1 + ri(2)); s.why = `The inspector counted ${s.hold.count} ${g.unit}, but the list says ${count}.`; }
      else { let g2 = g; while (g2 === g) g2 = GOODS[ri(GOODS.length)]; s.hold.item = g2.item; s.why = `The hold has ${g2.item}, but the list says ${g.item}.`; }
    }
    if (fault === 'weight') { s.cargo.total = count * g.each + (rnd() < 0.5 ? -1 : 1) * g.each * (1 + ri(2)); s.why = `${count} × ${g.each} is ${count * g.each}, not ${s.cargo.total}.`; }
    if (fault === 'seal') {
      if (rnd() < 0.5) { s.permit.stars = rnd() < 0.5 ? 2 : 4; s.why = `The seal on the permit has ${s.permit.stars} stars. The real seal has 3.`; }
      else { s.permit.mark = 'fish'; s.why = 'The seal on the permit has a fish, not an anchor. It is a forgery.'; }
    }
    if (fault === 'tag') {
      const pl = GOODS.filter((x) => x.plant)[ri(3)];
      Object.assign(s.cargo, { item: pl.item, unit: pl.unit, each: pl.each, total: count * pl.each, plant: true });
      s.hold.item = pl.item; s.tag = false; s.why = `${pl.item[0].toUpperCase() + pl.item.slice(1)} need a garden tag, and this ship has none.`;
    }
    if (rules >= 6 && fault !== 'tag') s.tag = s.cargo.plant;
    return s;
  }

  function dateText(d) { const m = Math.floor(d / 28), day = (d % 28) + 1; return `${day} ${MONTHS[m % 12]}`; }

  function sealSVG(stars, mark, size) {
    const r = size / 2;
    let s = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${r}" cy="${r}" r="${r - 2}" fill="#f3e2e0" stroke="#9a2e2e" stroke-width="2"/>`;
    if (mark === 'anchor') s += `<g stroke="#9a2e2e" stroke-width="2.2" fill="none" stroke-linecap="round"><line x1="${r}" y1="${r * 0.55}" x2="${r}" y2="${r * 1.45}"/><line x1="${r * 0.7}" y1="${r * 0.75}" x2="${r * 1.3}" y2="${r * 0.75}"/><path d="M${r * 0.6} ${r * 1.2} Q${r} ${r * 1.6} ${r * 1.4} ${r * 1.2}"/><circle cx="${r}" cy="${r * 0.48}" r="${r * 0.08}"/></g>`;
    else s += `<path d="M${r * 0.55} ${r} Q${r} ${r * 0.65} ${r * 1.3} ${r} Q${r} ${r * 1.35} ${r * 0.55} ${r} Z M${r * 1.3} ${r} L${r * 1.5} ${r * 0.8} L${r * 1.5} ${r * 1.2} Z" fill="#9a2e2e"/>`;
    for (let i = 0; i < stars; i++) {
      const a = -Math.PI / 2 + (i - (stars - 1) / 2) * 0.62;
      const x = r + Math.cos(a) * r * 0.7, y = r + Math.sin(a) * r * 0.7;
      s += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${r * 0.42}" fill="#9a2e2e">★</text>`;
    }
    return s + '</svg>';
  }

  const tries = {};
  function setup(L, play, api, idx) {
    tries[idx] = (tries[idx] || 0) + 1;
    const rnd = MG.rng((idx + 1) * 7919 + tries[idx] * 104729);
    const today = 28 * (3 + Math.floor(rnd() * 6)) + Math.floor(rnd() * 28);
    const active = RULES.slice(0, L.rules).map((r) => r.id);
    // the line of ships: at least one good ship, and the newest rule broken at least once
    const queue = [];
    const newest = active[active.length - 1];
    const plan = [];
    for (let k = 0; k < L.ships; k++) plan.push(rnd() < 0.45 ? null : active[Math.floor(rnd() * active.length)]);
    if (!plan.includes(newest)) plan[Math.floor(rnd() * L.ships)] = newest;
    if (!plan.includes(null)) plan[plan.indexOf(newest) === 0 ? 1 : 0] = null;
    plan.forEach((f) => queue.push(makeShip(rnd, today, L.rules, f)));

    let at = 0, mistakes = 0;
    const desk = el('div', { style: 'display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start' });
    play.appendChild(desk);
    const side = el('aside', { style: 'flex:0 1 260px;background:#efe6d2;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:15px' });
    side.appendChild(el('p', { style: 'margin:0 0 6px;font-family:Georgia,serif;font-size:18px', text: 'Today: ' + dateText(today) }));
    side.appendChild(el('b', { text: 'Harbor rules' }));
    side.appendChild(el('ol', { style: 'margin:6px 0 0;padding-left:20px;display:grid;gap:6px' }, RULES.slice(0, L.rules).map((r, i) => el('li', { text: r.text, style: i === L.rules - 1 && L.rules > 1 ? 'font-weight:600' : '' }))));
    if (L.rules >= 5) { const seal = el('div', { style: 'display:flex;align-items:center;gap:8px;margin-top:10px' }); seal.innerHTML = sealSVG(3, 'anchor', 64) + '<span>The real harbor seal</span>'; side.appendChild(seal); }
    desk.appendChild(side);
    const papers = el('div', { style: 'flex:1 1 320px' });
    desk.appendChild(papers);
    const card = (title, kids, color) => el('div', { style: `background:${color || '#fffdf7'};border:1px solid var(--line);border-radius:10px;padding:10px 14px;box-shadow:0 1px 0 rgba(0,0,0,.06);min-width:200px;flex:1` }, [el('b', { text: title, style: 'font-family:Georgia,serif;font-size:17px;display:block;margin-bottom:4px' }), ...kids]);
    const line = (t) => el('div', { text: t, style: 'font-size:15px' });

    function show() {
      papers.innerHTML = '';
      const s = queue[at];
      papers.appendChild(el('p', { style: 'margin:0 0 8px;color:var(--muted)', text: `Ship ${at + 1} of ${queue.length}` }));
      const wrap = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px' });
      const c = s.cargo;
      const list = [line(`Ship: ${s.name}`), line(`${s.captain}, from ${s.from}`), line(`Cargo: ${c.count} ${c.unit} of ${c.item}`)];
      if (L.rules >= 4) { list.push(line(`Each: ${c.each} lb`)); list.push(line(`Total weight: ${c.total} lb`)); }
      if (L.rules >= 6 && c.plant) list.push(el('div', { style: 'margin-top:4px;font-size:15px;' + (s.tag ? 'color:#2e6b3a;font-weight:600' : 'color:var(--muted)'), text: s.tag ? '🏷 Garden tag attached' : 'No garden tag' }));
      wrap.appendChild(card('Cargo list', list));
      if (s.permit) {
        const kids = [line(`Harbor permit for the ship ${s.permit.ship}`)];
        if (L.rules >= 2) kids.push(line(`Good until ${dateText(s.permit.until)}`));
        if (L.rules >= 5) { const sl = el('div', { style: 'margin-top:6px' }); sl.innerHTML = sealSVG(s.permit.stars, s.permit.mark, 64); kids.push(sl); }
        wrap.appendChild(card('Permit', kids, '#fbf3e6'));
      } else wrap.appendChild(card('Permit', [line('No permit was handed in.')], '#f4efe6'));
      if (L.rules >= 3) wrap.appendChild(card('Inspector’s slip', [line('Found in the hold:'), line(`${s.hold.count} ${s.cargo.unit} of ${s.hold.item}`)], '#eef3ea'));
      papers.appendChild(wrap);
      papers.appendChild(el('div', { style: 'display:flex;gap:10px;margin-top:14px;flex-wrap:wrap' }, [
        el('button', { type: 'button', class: 'btn solid', text: 'Let it unload', onclick: () => decide(true) }),
        el('button', { type: 'button', class: 'btn', text: 'Turn it away', onclick: () => decide(false) })
      ]));
    }
    function decide(admit) {
      const s = queue[at];
      const ok = admit === !s.fault;
      if (!ok) { mistakes++; api.status(admit ? `That ship should have been turned away. ${s.why}` : 'That ship’s papers were all in order. It should have unloaded.'); }
      else api.status(admit ? `The ${s.name} unloads.` : `Turned away. ${s.why}`);
      at++;
      if (at < queue.length) { show(); return; }
      papers.innerHTML = '';
      if (!mistakes) api.solved(`Every ship in the line was handled right.`);
      else {
        papers.appendChild(el('p', { text: `The line is done, with ${mistakes} mistake${mistakes > 1 ? 's' : ''}. A clean day at the desk means no mistakes.` }));
        papers.appendChild(el('button', { type: 'button', class: 'btn solid', text: 'Try the line again', onclick: () => api.restart() }));
      }
    }
    show();
    api.hint(L.hint);
    window.MGT = { L, queue, active, today, get at() { return at; } };
  }

  MG.start({ id: 'desk', levels: LEVELS, setup });
})();
