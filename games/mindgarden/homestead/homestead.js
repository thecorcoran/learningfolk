/*
  Homestead Year: a family homestead through the months. Each month you choose one thing to do.
  The family eats every month and the stove burns wood all winter. Stages add coin, things that pay off
  later, the family's spirits, and finally a whole year with three choices each month.
*/
(function () {
  'use strict';
  const { el } = MG;
  const CARDS = {
  fish:    { name: 'Go fishing', food: 3 },
  hunt:    { name: 'Hunt in the hills', food: 4, cheer: -1 },
  cut:     { name: 'Cut firewood', wood: 3 },
  chopbig: { name: 'Fell the big fir', wood: 6, cheer: -2 },
  sellwood:{ name: 'Sell firewood in town', wood: -3, coin: 4 },
  eggs:    { name: 'Sell eggs', food: -2, coin: 2 },
  neighbor:{ name: 'Work for a neighbor', coin: 3, cheer: -1 },
  flour:   { name: 'Buy flour', coin: -3, food: 5 },
  feast:   { name: 'Have a feast', food: -3, cheer: 3 },
  dance:   { name: 'Go to the barn dance', coin: -1, cheer: 2 },
  rest:    { name: 'Rest a while', cheer: 2 },
  garden:  { name: 'Plant the garden', food: -1, later: { months: 4, food: 7 } },
  orchard: { name: 'Plant apple trees', coin: -2, later: { months: 5, food: 4, coin: 3 } },
  pig:     { name: 'Buy a piglet', coin: -3, later: { months: 6, food: 8 } },
  woodlot: { name: 'Stack wood to season', wood: -2, later: { months: 3, wood: 6 } },
  preserve:{ name: 'Put up preserves', food: -2, later: { months: 4, food: 5 } },
};
  const LEVELS = [
 {
  "stage": "Food and wood",
  "rule": "It is summer on the homestead. Each month, choose one thing to do. The family eats 2 food every month, and from November the stove burns 2 wood a month. Do not run out, and have wood stacked for January.",
  "hint": "Winter comes in November. Fish early while it is warm, but leave enough months to cut wood.",
  "months": [
   6,
   11
  ],
  "meters": [
   "food",
   "wood"
  ],
  "start": {
   "food": 3,
   "wood": 1
  },
  "goal": {
   "wood": 6
  },
  "offer": [
   [
    "fish",
    "cut"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "Food and wood",
  "rule": "Less in the larder this time, and a bigger tree to fell.",
  "hint": "Felling the big fir gives a lot of wood in one month. Which month can you spare?",
  "months": [
   6,
   11
  ],
  "meters": [
   "food",
   "wood"
  ],
  "start": {
   "food": 3,
   "wood": 0
  },
  "goal": {
   "wood": 5,
   "food": 2
  },
  "offer": [
   [
    "cut",
    "fish"
   ],
   [
    "hunt",
    "cut"
   ],
   [
    "cut",
    "fish"
   ],
   [
    "fish",
    "chopbig"
   ],
   [
    "cut",
    "hunt"
   ],
   [
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "Coin",
  "rule": "New: coin. The family wants to save for a new plow by the end of the year. You can trade food and wood for coin, and coin for flour.",
  "hint": "Count backward from December: how many coin months do you need, and what must you have in store to afford them?",
  "months": [
   4,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin"
  ],
  "start": {
   "food": 6,
   "wood": 3,
   "coin": 4
  },
  "goal": {
   "coin": 6,
   "wood": 2
  },
  "offer": [
   [
    "eggs",
    "fish"
   ],
   [
    "cut",
    "neighbor"
   ],
   [
    "fish",
    "sellwood"
   ],
   [
    "neighbor",
    "fish"
   ],
   [
    "cut",
    "eggs"
   ],
   [
    "flour",
    "sellwood"
   ],
   [
    "cut",
    "neighbor"
   ],
   [
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "Coin",
  "rule": "A bigger plow fund, and not much wood to spare.",
  "hint": "Selling firewood brings good coin, but the stove needs wood in November and December.",
  "months": [
   4,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin"
  ],
  "start": {
   "food": 5,
   "wood": 6,
   "coin": 3
  },
  "goal": {
   "coin": 7,
   "wood": 2
  },
  "offer": [
   [
    "neighbor",
    "fish"
   ],
   [
    "sellwood",
    "fish"
   ],
   [
    "cut",
    "eggs"
   ],
   [
    "fish",
    "neighbor"
   ],
   [
    "cut",
    "flour"
   ],
   [
    "sellwood",
    "cut"
   ],
   [
    "fish",
    "neighbor"
   ],
   [
    "cut",
    "fish"
   ]
  ]
 },
 {
  "stage": "What you plant now",
  "rule": "New: some choices pay off later. A garden planted in spring brings food months later. Look at the \u201cComing\u201d list.",
  "hint": "Plant early. A garden in April feeds you in August.",
  "months": [
   3,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin"
  ],
  "start": {
   "food": 4,
   "wood": 1,
   "coin": 0
  },
  "goal": {
   "food": 7,
   "wood": 3
  },
  "offer": [
   [
    "garden",
    "neighbor"
   ],
   [
    "fish",
    "eggs"
   ],
   [
    "cut",
    "fish"
   ],
   [
    "neighbor",
    "fish"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "cut",
    "neighbor"
   ],
   [
    "flour",
    "cut"
   ],
   [
    "cut",
    "fish"
   ],
   [
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "What you plant now",
  "rule": "A piglet, an orchard, a wood lot: all take time. Decide what is worth waiting for.",
  "hint": "Something bought in spring may not pay off before the year ends. Check when it arrives.",
  "months": [
   2,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin"
  ],
  "start": {
   "food": 7,
   "wood": 4,
   "coin": 5
  },
  "goal": {
   "food": 8,
   "coin": 3,
   "wood": 3
  },
  "offer": [
   [
    "pig",
    "fish"
   ],
   [
    "garden",
    "neighbor"
   ],
   [
    "woodlot",
    "fish"
   ],
   [
    "fish",
    "cut"
   ],
   [
    "neighbor",
    "orchard"
   ],
   [
    "cut",
    "eggs"
   ],
   [
    "fish",
    "neighbor"
   ],
   [
    "cut",
    "sellwood"
   ],
   [
    "preserve",
    "cut"
   ],
   [
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "Spirits",
  "rule": "New: spirits. Hard work wears the family down, and the dark winter months lower spirits by 1 each month. Keep spirits above zero.",
  "hint": "Felling the big fir costs 2 spirits. Plan a rest or a feast after it.",
  "months": [
   6,
   11
  ],
  "meters": [
   "food",
   "wood",
   "cheer"
  ],
  "start": {
   "food": 3,
   "wood": 3,
   "cheer": 5
  },
  "goal": {
   "wood": 5,
   "cheer": 2
  },
  "offer": [
   [
    "chopbig",
    "fish"
   ],
   [
    "rest",
    "hunt"
   ],
   [
    "hunt",
    "cut"
   ],
   [
    "feast",
    "chopbig"
   ],
   [
    "cut",
    "rest"
   ],
   [
    "fish",
    "chopbig"
   ]
  ]
 },
 {
  "stage": "Spirits",
  "rule": "Food, wood, coin and spirits together.",
  "hint": "Spirits drop every winter month. Go into November with some to spare.",
  "months": [
   5,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin",
   "cheer"
  ],
  "start": {
   "food": 7,
   "wood": 3,
   "coin": 4,
   "cheer": 4
  },
  "goal": {
   "wood": 5,
   "coin": 3,
   "cheer": 2
  },
  "offer": [
   [
    "neighbor",
    "rest"
   ],
   [
    "hunt",
    "dance"
   ],
   [
    "chopbig",
    "fish"
   ],
   [
    "neighbor",
    "feast"
   ],
   [
    "cut",
    "dance"
   ],
   [
    "hunt",
    "sellwood"
   ],
   [
    "chopbig",
    "rest"
   ]
  ]
 },
 {
  "stage": "A whole year",
  "rule": "New: a whole year, January to December, with three choices each month.",
  "hint": "January and February are cold and dark. Start the year by keeping warm and cheerful, and plant in March.",
  "months": [
   0,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin",
   "cheer"
  ],
  "start": {
   "food": 8,
   "wood": 8,
   "coin": 4,
   "cheer": 5
  },
  "goal": {
   "coin": 6,
   "wood": 4,
   "cheer": 1
  },
  "offer": [
   [
    "rest",
    "cut",
    "neighbor"
   ],
   [
    "fish",
    "cut",
    "dance"
   ],
   [
    "garden",
    "chopbig",
    "eggs"
   ],
   [
    "neighbor",
    "fish",
    "rest"
   ],
   [
    "pig",
    "fish",
    "cut"
   ],
   [
    "sellwood",
    "fish",
    "dance"
   ],
   [
    "neighbor",
    "cut",
    "hunt"
   ],
   [
    "feast",
    "eggs",
    "fish"
   ],
   [
    "cut",
    "neighbor",
    "preserve"
   ],
   [
    "sellwood",
    "hunt",
    "rest"
   ],
   [
    "cut",
    "fish",
    "dance"
   ],
   [
    "neighbor",
    "fish",
    "cut"
   ]
  ]
 },
 {
  "stage": "A whole year",
  "rule": "A lean year. Every store starts low and the family wants all four in good shape by December.",
  "hint": "Look at the whole list of goals before you begin. The plow fund is the hardest; start it early.",
  "months": [
   0,
   11
  ],
  "meters": [
   "food",
   "wood",
   "coin",
   "cheer"
  ],
  "start": {
   "food": 8,
   "wood": 8,
   "coin": 3,
   "cheer": 5
  },
  "goal": {
   "coin": 6,
   "food": 2,
   "wood": 2
  },
  "offer": [
   [
    "cut",
    "rest",
    "neighbor"
   ],
   [
    "fish",
    "dance",
    "cut"
   ],
   [
    "woodlot",
    "garden",
    "neighbor"
   ],
   [
    "orchard",
    "fish",
    "rest"
   ],
   [
    "pig",
    "eggs",
    "cut"
   ],
   [
    "fish",
    "neighbor",
    "sellwood"
   ],
   [
    "hunt",
    "cut",
    "dance"
   ],
   [
    "eggs",
    "feast",
    "neighbor"
   ],
   [
    "cut",
    "preserve",
    "fish"
   ],
   [
    "sellwood",
    "hunt",
    "rest"
   ],
   [
    "chopbig",
    "fish",
    "dance"
   ],
   [
    "neighbor",
    "cut",
    "feast"
   ]
  ]
 }
];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WINTER = new Set([0, 1, 2, 10, 11]);
  const METER = { food: ['Food', '#b5651d'], wood: ['Wood', '#6b4f2a'], coin: ['Coin', '#a8842c'], cheer: ['Spirits', '#3d7ea6'] };
  const GOALWORD = { food: 'food in the larder', wood: 'wood stacked', coin: 'coin for the new plow', cheer: 'spirits' };

  function upkeep(L, mi) {
    const u = { food: -2 };
    if (L.meters.includes('wood') && WINTER.has(mi)) u.wood = -2;
    if (L.meters.includes('cheer') && WINTER.has(mi)) u.cheer = -1;
    return u;
  }
  const sign = (n) => (n > 0 ? '+' + n : '−' + Math.abs(n));
  function effectText(c, mi) {
    const parts = [];
    ['food', 'wood', 'coin', 'cheer'].forEach((m) => { if (c[m]) parts.push(`${sign(c[m])} ${METER[m][0].toLowerCase()}`); });
    if (c.later) {
      const when = mi + c.later.months;
      const got = ['food', 'wood', 'coin', 'cheer'].filter((m) => c.later[m]).map((m) => `${sign(c.later[m])} ${METER[m][0].toLowerCase()}`).join(', ');
      parts.push(when <= 11 ? `in ${MONTHS[when]}: ${got}` : `${got} next year, too late for this one`);
    }
    return parts.join(' · ');
  }

  function setup(L, play, api) {
    const months = [];
    for (let m = L.months[0]; m <= L.months[1]; m++) months.push(m);
    const picks = [];

    const goal = el('p', { style: 'margin:0 0 10px;font-size:16px' });
    goal.textContent = 'By the end of December: ' + Object.keys(L.goal).map((m) => `at least ${L.goal[m]} ${GOALWORD[m]}`).join(', ') + '. Never let anything fall below zero. The thin black line on a bar marks the goal.';
    play.appendChild(goal);
    const bars = el('div', { style: 'display:grid;gap:6px;max-width:520px;margin-bottom:12px' });
    play.appendChild(bars);
    const cal = el('ol', { style: 'list-style:none;padding:0;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:4px', 'aria-label': 'The months' });
    play.appendChild(cal);
    const coming = el('p', { style: 'margin:0 0 10px;color:var(--muted);font-size:15px' });
    play.appendChild(coming);
    const choose = el('div');
    play.appendChild(choose);
    const log = el('ul', { style: 'margin:12px 0 0;padding-left:20px;color:var(--muted);font-size:15px;display:grid;gap:2px' });
    play.appendChild(log);

    function simulate() {
      // replay every choice so far from the start of the year
      const s = Object.assign({}, L.start), later = [], lines = [];
      let failed = null;
      for (let k = 0; k < picks.length; k++) {
        const mi = months[k], c = CARDS[L.offer[k][picks[k]]];
        const msg = [c.name + '.'];
        ['food', 'wood', 'coin', 'cheer'].forEach((m) => { if (c[m]) s[m] = (s[m] || 0) + c[m]; });
        if (c.later) later.push(Object.assign({ at: k + c.later.months, from: c.name }, c.later));
        later.filter((x) => x.at === k).forEach((x) => {
          ['food', 'wood', 'coin', 'cheer'].forEach((m) => { if (x[m]) s[m] += x[m]; });
          msg.push(`${x.from} paid off: ${['food', 'wood', 'coin', 'cheer'].filter((m) => x[m]).map((m) => sign(x[m]) + ' ' + METER[m][0].toLowerCase()).join(', ')}.`);
        });
        const u = upkeep(L, mi);
        Object.keys(u).forEach((m) => { s[m] += u[m]; });
        msg.push('The family ate 2 food' + (u.wood ? ', the stove burned 2 wood' : '') + (u.cheer ? ', and the dark days cost 1 spirits' : '') + '.');
        lines.push(`${MONTHS[mi]}: ${msg.join(' ')}`);
        const low = L.meters.filter((m) => s[m] < 0);
        if (low.length) { failed = { k, low }; break; }
      }
      return { s, later: later.filter((x) => x.at >= picks.length), lines, failed };
    }

    function draw() {
      const { s, later, lines, failed } = simulate();
      bars.innerHTML = '';
      L.meters.forEach((m) => {
        const v = s[m] || 0, g = L.goal[m];
        const pct = Math.max(0, Math.min(100, v * 6));
        bars.appendChild(el('div', { style: 'display:grid;grid-template-columns:5.5em 1fr 3em;align-items:center;gap:8px' }, [
          el('span', { text: METER[m][0] }),
          el('div', { style: 'height:14px;border-radius:7px;background:#e8e1d1;position:relative;overflow:hidden' }, [
            el('div', { style: `position:absolute;inset:0 auto 0 0;width:${pct}%;background:${v < 0 ? '#9a2e2e' : METER[m][1]}` }),
            g ? el('div', { title: 'goal', style: `position:absolute;top:0;bottom:0;left:${Math.min(99, g * 6)}%;width:2px;background:var(--ink)` }) : null]),
          el('b', { text: String(v), style: 'text-align:right' + (v < 0 ? ';color:#9a2e2e' : '') })]));
      });
      cal.innerHTML = '';
      months.forEach((mi, k) => cal.appendChild(el('li', {
        text: MONTHS[mi].slice(0, 3), title: k < picks.length ? CARDS[L.offer[k][picks[k]]].name : MONTHS[mi],
        style: `padding:4px 8px;border-radius:8px;font-size:14px;border:1px solid var(--line);${k < picks.length ? 'background:#e9dcc0' : k === picks.length ? 'background:var(--ink);color:var(--paper,#fff)' : ''}${WINTER.has(mi) ? ';border-style:dashed' : ''}`
      })));
      coming.textContent = later.length ? 'Coming: ' + later.map((x) => `${x.from} pays off in ${x.at < months.length ? MONTHS[months[x.at]] : 'next year'}`).join('; ') + '.' : '';
      log.innerHTML = '';
      lines.slice().reverse().forEach((t) => log.appendChild(el('li', { text: t })));
      choose.innerHTML = '';
      api.status('');
      if (failed) {
        const m = failed.low.map((x) => METER[x][0].toLowerCase());
        api.status(`In ${MONTHS[months[failed.k]]} the family ran out of ${m.join(' and ')}. Go back a month or two and choose differently.`);
        return;
      }
      if (picks.length === months.length) {
        const short = Object.keys(L.goal).filter((m) => (s[m] || 0) < L.goal[m]);
        if (!short.length) api.solved('The family came through the year with everything they hoped for.');
        else api.status(`December is done, but you are short of ${short.map((m) => GOALWORD[m]).join(' and ')}. Go back and try a different plan.`);
        return;
      }
      const k = picks.length, mi = months[k];
      choose.appendChild(el('p', { style: 'margin:0 0 6px;font-family:Georgia,serif;font-size:21px', text: `${MONTHS[mi]}: what will you do?` }));
      const row = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px' });
      L.offer[k].forEach((id, j) => {
        const c = CARDS[id];
        row.appendChild(el('button', { type: 'button', class: 'card-choice', style: 'flex:1 1 180px;text-align:left;padding:12px 14px;border:1.5px solid var(--ink);border-radius:12px;background:var(--surface,#fffdf7);color:var(--ink);font:inherit;cursor:pointer', onclick: () => { picks.push(j); draw(); } }, [
          el('b', { text: c.name, style: 'display:block;font-family:Georgia,serif;font-size:18px' }),
          el('span', { text: effectText(c, mi), style: 'font-size:15px' })]));
      });
      choose.appendChild(row);
    }
    api.tool('Back one month', () => { if (api.isSolved()) return; picks.pop(); draw(); });
    api.tool('Start over', () => api.restart());
    api.hint(L.hint);
    draw();
    window.MGT = { L, CARDS, months };
  }

  MG.start({ id: 'homestead', levels: LEVELS, setup });
})();
