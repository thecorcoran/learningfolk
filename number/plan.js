// Number Folk's part of each child's day. Used by the shared Today page (/today/).
// Needs /family/family.js loaded first. A child is in Number Folk once Our family gives them a math stage (kid.math, 1-6).
//   await LFNumber.load(kid) -> ctx
//   LFNumber.plan(kid, day, ctx) -> [{ slot, key, who, mins, title, sub, url, cta }]   day: 0 = Sunday
//
// Stage 1: a Number Table lesson Monday, Wednesday and Friday; stage 2: each weekday. A Number Game Tuesday, Thursday and Saturday. Stages 3-6: a short
// "number talk" with real things each weekday, until their Number Table lessons are written. Each starts with things in the hand and ends with "How do you know?" or undoing what was done.
(function () {
  'use strict';
  // TALKS[stage][weekday 1-5] = [title, what you do]
  const TALKS = {
    1: {
      1: ['Count the forks', 'Set the table together. Touch each fork as you say its number. Ask: how many forks? The last number you said tells you.'],
      2: ['Quick looks', 'Hide 1 to 5 beans under a cup. Lift it for a moment, then cover it again. How many? How do you know without counting?'],
      3: ['Longer and shorter', 'Find two spoons. Which is longer? Line their ends up to check. Then find something longer than both.'],
      4: ['Five on your fingers', 'Show five on one hand. Now show five another way, like three and two. Is it still five? How do you know?'],
      5: ['Count the stairs', 'Count the steps going up, then count them coming down. Is it the same number? Why?']
    },
    2: {
      1: ['Hiding beans', 'Count out 10 beans. Hide some in your hand and show the rest. How many are hiding? How do you know?'],
      2: ['Take away, then undo', 'Seven apples on the table; take two away. How many now? Put them back: you have undone it. How many?'],
      3: ['Hand spans', 'Measure the table in their hand spans, then in yours. Why are the numbers different?'],
      4: ['The missing number', 'Some beans under a cup and 3 beside it make 7. How many are under the cup? Lift it and check.'],
      5: ['Ways to make ten', 'Fill an egg carton\'s ten cups with two colours of beans. How many of each? Find another way to make ten.']
    },
    3: {
      1: ['Bundles of ten', 'Count 34 straws or sticks. Band them in tens. How many tens? How many ones left over?'],
      2: ['Coins', 'Make 37 cents with coins. Now make 37 cents a different way. Which way uses fewer coins?'],
      3: ['The clock', 'At lunch, read the hour and the half hour on a real clock. Where will the hands be in one hour?'],
      4: ['Doubles help', 'Make 6 + 6 with beans. Now add one more bean: 6 + 7. How did the double help?'],
      5: ['The ruler', 'Measure three things in inches. Which is longest? By how much?']
    },
    4: {
      1: ['Equal groups', 'Four plates with three crackers on each. How many crackers? Say it as four groups of three.'],
      2: ['Cover it', 'Cover a book with sticky notes or crackers in rows. Count the rows and the columns. How many in all? Is there a quicker way?'],
      3: ['Trading ten ones', 'Make 48 and 27 with bundles and loose sticks. Put them together. When there are ten loose ones, band them into a ten.'],
      4: ['Around the edge', 'Walk around a rug with a tape measure. How far around? That is its perimeter.'],
      5: ['Take away, then check', 'Work out 63 − 28 with bundles. Then add 28 back. Do you get 63 again?']
    },
    5: {
      1: ['Fair shares', 'Share 24 beans fairly among 4 bowls. How many in each? Now: how many groups of 4 fit in 24?'],
      2: ['Split the array', 'Lay out 6 rows of 7 beans. Split it into 5 rows and 1 row. How do the two parts help you find 6 × 7?'],
      3: ['Thirds and quarters', 'Fold one paper strip into thirds and another into quarters. Which piece is bigger? Why, when 4 is more than 3?'],
      4: ['Square corners', 'Fold a paper to make a square corner. Find three square corners in the room, and one corner that is not square.'],
      5: ['Undo times', '8 × 6 = 48. So how many 6s fit in 48? Show it with beans, then say why.']
    },
    6: {
      1: ['Equal fractions', 'Fold a strip in half, then in half again. Is one half the same as two fourths? Show it on the strip.'],
      2: ['Double the recipe', 'A recipe needs 3/4 cup. Measure it twice into a bowl. How much is that? Check with the cups.'],
      3: ['How many scoops?', 'How many half-cup scoops fill 3 cups? Try it with water or rice, then say why it is twice as many.'],
      4: ['Dimes and pennies', 'Show 3 dimes, then 30 pennies. Same money? Write it both ways as part of a dollar.'],
      5: ['Fill the box', 'Fill a small box with blocks or sugar cubes. Count one layer, then the layers. How many in all?']
    }
  };

  // Number Table and Number Games exist for these stages; later stages keep the number talks until theirs are written
  const TABLE_STAGES = [1, 2];
  let LESSONS = null;
  async function load(kid) {
    if (!TABLE_STAGES.includes(kid.math)) return {};
    if (!LESSONS) { try { LESSONS = await (await fetch('/number/table/lessons.json')).json(); } catch (e) { LESSONS = null; } }
    let at = 0;
    try { const s = JSON.parse(LFFamily.storage(kid.id).getItem('learningfolk.numbertable.v1') || '{}'); at = (s.at && s.at[kid.math]) || 0; } catch (e) {}
    const list = LESSONS && LESSONS.stages[kid.math] ? LESSONS.stages[kid.math].lessons : null;
    return { lesson: list ? (list[at] || null) : null, finished: list ? at >= list.length : false };
  }

  function plan(kid, day, ctx) {
    const st = kid.math, items = [];
    if (!st || day === 0) return items;
    if (TABLE_STAGES.includes(st)) {
      const l = ctx && ctx.lesson;
      // stage 1 is the youngest: lessons Monday, Wednesday and Friday, with a game on the days between
      const tableDay = st === 1 ? (day === 1 || day === 3 || day === 5) : (day >= 1 && day <= 5);
      if (tableDay) items.push({ slot: 'morning', key: 'n-table', who: 'together', mins: 10,
        title: ctx && ctx.finished ? 'Number Table: go back over a hard one' : 'Number Table' + (l ? ': ' + l.title : ''),
        sub: l ? 'Lesson ' + l.n + '. Real things first, then the name, then "How do you know?"' : 'Today\'s lesson, with things from around the house.', url: '/number/table/', cta: 'Open' });
      if (day === 2 || day === 4 || day === 6) items.push({ slot: 'anytime', key: 'n-games', who: 'together', mins: 5, title: 'Number Game', sub: 'A card, dice or bean game. Stop while it is still fun.', url: '/number/games/', cta: 'Pick one' });
      return items;
    }
    if (day === 6) return items; // weekends are for living with numbers, not lessons
    const t = TALKS[st] && TALKS[st][day];
    if (st >= 5) items.push({ slot: 'morning', key: 'n-fg', who: 'alone', mins: 5, title: 'Fact Garden', sub: 'Times-table facts, 0 to 12. It ends by itself.', url: '/number/fact-garden/', cta: 'Open' });
    if (t) items.push({ slot: 'afternoon', key: 'n-talk', who: 'together', mins: 5, title: 'Number talk: ' + t[0], sub: t[1], url: null, cta: null });
    return items;
  }

  function note(kid) {
    const n = String(kid.name).replace(/[&<>"']/g, '');
    if (TABLE_STAGES.includes(kid.math)) return `<b>Math:</b> one Number Table lesson ${kid.math === 1 ? 'on Monday, Wednesday and Friday' : 'each weekday'}, in order. A lesson can take more than one day: tap <i>Again tomorrow</i> and come back to it. When ${n} can do the stage's work with things in hand and tell you why, move them up in <a href="/family/">Our family</a>.`;
    return `<b>Math:</b> Number Table lessons and Number Games for stage ${kid.math} are still being made. Until then, each weekday has a short number talk with things from around the house. When ${n} is ready for the next stage, move them up in <a href="/family/">Our family</a>.`;
  }

  const TOOLS = [
    { key: 'n-table', name: 'Number Table', what: 'together, a lesson 3 days a week at stage 1, each weekday at stage 2' },
    { key: 'n-games', name: 'Number Games', what: 'together, cards and dice, stages 1–2' },
    { key: 'n-talk', name: 'Number talks', what: 'together, no screen, 5 min on weekdays, stages 3–6' },
    { key: 'n-fg', name: 'Fact Garden', what: 'on their own, a screen, times tables, stages 5–6' }
  ];

  window.LFNumber = { load, plan, note, TALKS, TOOLS };
})();
