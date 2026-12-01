// Writing Folk's part of each child's day. Used by the shared Today page (/today/).
// Needs /family/family.js loaded first; /reading/plan.js too, when it is there, so writing can name what was read.
//   await LFWriting.load(kid) -> ctx
//   LFWriting.plan(kid, day, ctx, all) -> [{ slot, key, who, mins, title, sub, url, cta }]   day: 0 = Sunday
//     all = every program's context (all.reading has this week's little book), so a piece of writing can grow from the reading
//
// Stages 1-5 are the reading stage. Once a child is a Reader, writing has its own stage, 6-13 (LFFamily.writingStage).
// Every week has a little of each of the five makings: a book (Story Desk, then their own books), a letter, a poem,
// and from stage 6 an essay; and November is for a story or a novel, at every stage.
(function () {
  'use strict';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function mondayOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  const weekNo = d => Math.floor(mondayOf(d).getTime() / (7 * 864e5));
  const isoDay = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const stageOf = kid => kid.stage <= 5 ? kid.stage : Math.min(13, Math.max(6, kid.wstage || 6));

  // "Say it, then write it": short talks for stages 1-5, used only if Writing Table's lessons cannot be loaded.
  const TALKS = {
    1: [['Tell it to me', 'They tell you about something that happened today. Write down their words exactly, then read them back: "You said that!"'],
        ['Say a sentence', 'Point at something in the room. They say a whole sentence about it ("The cat is on the bed."). Clap once for each word.'],
        ['Rhyme time', 'Say a word: cat. They find words that rhyme. Then make up a silly line together: "The cat sat on a hat."'],
        ['My name', 'They write the first letter of their name, saying its sound. Then trace the rest of their name, which you write in big letters.'],
        ['Who, where, what happened', 'Make up a tiny story together. Ask: who is in it? Where are they? What happened? You write the three answers down.'],
        ['A label', 'They draw something they love. You write its name beside it while they say each sound with you.']],
    2: [['Say it, then write it', 'They say one sentence about their morning. Say it back together, counting the words on fingers. Then they write the first word.'],
        ['Word for a picture', 'They draw three things on a page and label each with a word they can spell from its sounds: cat, sun, hat.'],
        ['Finish my sentence', 'You write "I can see a ___." They read it and finish it, spelling the last word from its sounds.'],
        ['Thank-you words', 'Talk about someone who did something kind. They tell you what to say. You write it; they copy the first line.'],
        ['Silly sentences', 'Make sentences with only words they can spell: "A big pig sat in a pot." They write one.'],
        ['Tell, then write', 'They tell you what happened in yesterday\'s story. Then they write one sentence of it, sounding out each word.']],
    3: [['Two sentences', 'They say two sentences about something they did. They write the first, with a capital at the start and a full stop at the end.'],
        ['First, then, last', 'Talk through making toast: what first, what next, what last? They write three short lines: First… Then… Last…'],
        ['Make it bigger', 'Write "The dog ran." Ask: what dog? where? They say a bigger sentence. Write it together: "The big brown dog ran to the pond."'],
        ['A question', 'They think of a question to ask Grandma or a friend. They write it, with a question mark.'],
        ['Fix it', 'You write a sentence with two mistakes (no capital, no full stop). They find and fix them.'],
        ['Tell it in three', 'They tell yesterday\'s story in three sentences: beginning, middle, end. They write the beginning.']],
    4: [['And, but, because', 'Start a sentence for them: "I like rain because…". They finish it aloud, then write it. Try "but" next time.'],
        ['Where and when', 'They write a sentence about something they did, then add when ("This morning") and where ("in the garden").'],
        ['Say it better', 'They write "It was good." Ask what made it good. They write a sentence that shows it instead.'],
        ['Join them', 'Write two short sentences: "The cat ran. The cat hid." They join them into one: "The cat ran and hid."'],
        ['A list poem', 'Pick a topic: things in my pocket. They write five lines, one thing per line, starting each with "A".'],
        ['A note', 'They write a short note to someone in the house and leave it where it will be found.']],
    5: [['Retell it short', 'They retell a fable in four sentences, out loud first, then on paper. The last sentence tells the lesson.'],
        ['Because, so', 'Give them a fact: "The ice melted." They write why (because…) and what happened next (so…).'],
        ['Describe it', 'Put an apple on the table. They write three sentences: how it looks, how it feels, how it tastes.'],
        ['Who said it', 'They write a sentence with someone talking in it: Mom said, "Time for lunch." Show the quotation marks.'],
        ['A new ending', 'They tell a different ending to a story they know, then write it in three or four sentences.'],
        ['Read it aloud', 'They read their best sentence from the week aloud to someone. Then they choose one word to make better.']]
  };

  // Stages 6-13: writing exercises. Thursday's essay on the own-reading high school track, and the fallback if Writing Table's lessons cannot be loaded.
  // The old school order: retell, describe and explain, compare and weigh, then the question; in high school, essays from what they read.
  const EXERCISES = {
    6: [['Retell it', 'They tell back a chapter or a fable, then write the retelling as one paragraph: who, where, what happened, how it ended.'],
        ['The moral', 'After a fable, they write it in a few sentences and end with "The moral is…", in their own words.'],
        ['Copy, then change', 'They copy two sentences from a good book, then write two of their own in the same pattern.'],
        ['Tell it from inside', 'They retell a story as one of its characters: "I am the tortoise. This morning…"']],
    7: [['Describe it', 'A room, an animal, a place they love: a paragraph that lets someone see it without being there.'],
        ['Explain a saying', 'Pick a saying ("Look before you leap"). They explain what it means, give an example, and say whether it is true.'],
        ['Summary', 'They sum up a chapter in five sentences, keeping only what matters most.'],
        ['How to', 'They explain how to do something they can do, step by step, so someone else could follow it.']],
    8: [['Compare two', 'Two characters, two heroes, two animals: how are they alike, how different, and which do they admire more, and why?'],
        ['Could it be true?', 'Take a story they read. Argue that it could really have happened; then argue that it could not.'],
        ['Use a passage', 'They make one claim about a book and back it with a short passage, copied exactly, saying where it is.'],
        ['A character sketch', 'What is this person like? They show it with three things the person says or does.']],
    9: [['Both sides', 'A question with two answers (Was Odysseus wise or only clever?). A paragraph for each side, then one saying which is stronger.'],
        ['It seems that…', 'The disputed question, child\'s size: "It seems that… On the other hand… I answer that…", then a reply to the first side.'],
        ['Define it', 'What is courage? A definition, two examples, and one thing that looks like courage but is not.'],
        ['Rewrite and cut', 'They take last week\'s essay and make it shorter and clearer, cutting every word it does not need.']],
    10: [['The week\'s question', 'A written answer to a question from what they are reading this week: a claim, reasons, and passages cited by book and line.'],
         ['Talk, then write', 'They argue the question at dinner first. The next day they write the answer they wish they had given.'],
         ['Imitate it', 'They write a paragraph in the manner of the author they are reading: a Homeric simile, a Plutarch comparison.'],
         ['Revise', 'They choose one essay from the month and rewrite it for someone else to read.']],
    11: [['The argument', 'An essay that argues one side, answers the strongest objection, and cites its sources.'],
         ['A moral letter', 'A letter to a friend on a question of how to live, in the manner of Seneca\'s letters.'],
         ['Research', 'A question that needs looking up: notes from three sources, then the answer in their own words, with each source named.'],
         ['Revise', 'They rewrite an essay from the month after someone else has read it and asked questions.']],
    12: [['The disputed question', 'In full: the question, objections, "on the contrary", "I answer that", and a reply to each objection.'],
         ['A personal essay', 'In the manner of Montaigne: a question from their own life, turned over honestly.'],
         ['Compare across the ages', 'Two authors from different centuries on the same question. Where do they agree? Who is right?'],
         ['Revise', 'They cut an essay to half its length without losing its argument.']],
    13: [['The thesis', 'A step on the senior thesis: the question, the sources, an outline, a section drafted, or a section revised.'],
         ['Defend it', 'They explain the week\'s writing at the table and answer questions about it. Then they write what they would change.'],
         ['A letter that matters', 'A letter of application, or a letter to a younger brother or sister to read when they are older.'],
         ['Revise', 'They choose their best essay of the year and make it ready to give to someone.']]
  };

  // November: the story or novel at every stage. The goal grows rung by rung.
  const NOVEMBER = {
    1: { goal: 8, unit: 'pages', what: 'a told story, made into a little book' }, 2: { goal: 8, unit: 'pages', what: 'a little book, a sentence on each page' },
    3: { goal: 50, unit: 'words', what: 'a story with a beginning, middle and end' }, 4: { goal: 150, unit: 'words', what: 'a series of little books' },
    5: { goal: 500, unit: 'words', what: 'a chapter book' }, 6: { goal: 2000, unit: 'words', what: 'a long story' },
    7: { goal: 5000, unit: 'words', what: 'a novella' }, 8: { goal: 10000, unit: 'words', what: 'a short novel' },
    9: { goal: 20000, unit: 'words', what: 'a novel' }, 10: { goal: 25000, unit: 'words', what: 'a novel' }, 11: { goal: 35000, unit: 'words', what: 'a novel' },
    12: { goal: 50000, unit: 'words', what: 'a full novel' }, 13: { goal: 50000, unit: 'words', what: 'a new novel, or last year\'s revised and printed' }
  };

  let RTM = null, LESSONS = null, GB = null, POEMS = null;
  const TABLE_STAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; // stages with Writing Table lessons so far
  async function load(kid) {
    if (!RTM) { try { RTM = await (await fetch('/reading/read-to-me/content.json')).json(); } catch (e) { RTM = null; } }
    const st = stageOf(kid), ctx = { stage: st };
    if (st >= 6 && !POEMS) { try { POEMS = await (await fetch('/writing/poems/poems.json')).json(); } catch (e) { POEMS = null; } }
    if (TABLE_STAGES.includes(st)) {
      if (!LESSONS) { try { LESSONS = await (await fetch('/writing/table/lessons.json')).json(); } catch (e) { LESSONS = null; } }
      let at = 0;
      try { const s = JSON.parse(LFFamily.storage(kid.id).getItem('learningfolk.writingtable.v1') || '{}'); at = (s.at && s.at[st]) || 0; } catch (e) {}
      const list = LESSONS && LESSONS.stages[st] ? LESSONS.stages[st].lessons : null;
      if (list) { ctx.lesson = list[at] || null; ctx.finished = at >= list.length; }
    }
    // high school on the Great Books track: this week's reading, from the child's place in /writing/great-books/
    if (st >= 10 && kid.track !== 'own') {
      if (!GB) { try { GB = await (await fetch('/writing/great-books/weeks.json')).json(); } catch (e) { GB = null; } }
      let s = {}; try { s = JSON.parse(LFFamily.storage(kid.id).getItem('learningfolk.greatbooks.v1') || '{}'); } catch (e) {}
      const g = String(st - 1), books = GB && GB.grades[g] ? GB.grades[g].books : null, at = (s.at && s.at[g]) || 0;
      if (books) {
        ctx.gb = { grade: g, book: books[at] || null, finished: at >= books.length };
        // a reading can take one to five weeks: which week of it is this? (the start is kept with the child's place)
        if (ctx.gb.book) {
          s.start = s.start || {}; s.start[g] = s.start[g] || {};
          const mon = mondayOf(new Date());
          // first seen Friday to Sunday: it starts properly next Monday
          if (!s.start[g][at]) { const d = new Date(), st0 = new Date(mon); if ([0, 5, 6].includes(d.getDay())) st0.setDate(st0.getDate() + 7); s.start[g][at] = isoDay(st0); try { LFFamily.storage(kid.id).setItem('learningfolk.greatbooks.v1', JSON.stringify(s)); } catch (e) {} }
          const n = ctx.gb.book.weeks || 1, k = Math.max(1, Math.round((mon - mondayOf(new Date(s.start[g][at] + 'T12:00'))) / (7 * 864e5)) + 1);
          Object.assign(ctx.gb, { week: k, weeks: n, last: k >= n });
        }
      }
    }
    return ctx;
  }
  // this month's poem: from the Read to Me poems for stages 1-5, and from poems.json for stages 6-13
  function poemOf(st, d) {
    if (st >= 6 && POEMS && POEMS.stages[st]) { const l = POEMS.stages[st], p = l[(d || new Date()).getMonth() % l.length]; return { id: 's' + st, title: p.title }; }
    if (!RTM) return null;
    const list = RTM.order[Math.min(5, st)].poem, id = list[(d || new Date()).getMonth() % list.length];
    return { id, title: RTM.pieces[id].title };
  }

  function plan(kid, day, ctx, all) {
    const st = (ctx && ctx.stage) || stageOf(kid), items = [], now = new Date(), wk = weekNo(now);
    const add = (slot, key, who, mins, title, sub, url, cta) => items.push({ slot, key, who, mins, title, sub, url, cta });
    if (day === 0) return items;
    const nov = now.getMonth() === 10, N = NOVEMBER[st];
    const poem = poemOf(st, now);
    const letterWeek = wk % 2 === 0;
    const reading = all && all.reading;
    // yesterday's read-aloud, so Wednesday's story can grow from it
    const told = (window.LFReading && LFReading.readAloud && reading) ? LFReading.readAloud(kid, DAYS[day - 1]) : null;
    const toldTitle = told && !/^This month's poem/.test(told.title) ? told.title.replace(/, part \d+$|, all of it again$/, '') : null;
    if (st <= 5) {
      // Writing Table on Mondays and Thursdays (Thursdays only in November, when Monday is for the November book)
      if ((day === 1 && !nov) || day === 4) {
        const l = ctx && ctx.lesson;
        if (l || (ctx && ctx.finished)) add('afternoon', 'w-table', 'together', 10, ctx.finished ? 'Writing Table: go back over a favourite' : 'Writing Table: ' + l.title,
          ctx.finished ? 'Every lesson in this stage is done. Choose one to do again.' : 'Lesson ' + l.n + '. Hear it, say it, then write it: ' + ({ book: 'toward a book', letter: 'a letter', poem: 'a poem', story: 'a story', essay: 'telling back and giving reasons', hand: 'handwriting and spelling' })[l.make] + '.', '/writing/table/', 'Open');
        else if (day === 1) { const t = TALKS[st][wk % TALKS[st].length]; add('afternoon', 'w-talk', 'together', 5, (st === 1 ? 'Tell it: ' : 'Say it, then write it: ') + t[0], t[1], null, null); }
      }
      if (nov && (day === 1 || day === 3 || day === 5)) add('afternoon', 'w-nov', st <= 2 ? 'together' : 'alone', 10, 'November book: the next page', st <= 2 ? 'They tell the next page; you write it down. They draw.' : `Toward ${N.goal} ${N.unit}: ${N.what}. Count today's words when they finish.`, '/writing/november/', 'Open');
      // the hand on Tuesdays and on Fridays without a letter: handwriting at stage 1, then dictation (stage 2's Tuesday is still handwriting)
      const handDay = day === 2 || (day === 5 && !letterWeek);
      if (handDay && (st === 1 || (st === 2 && day === 2))) add('afternoon', 'hand', 'together', 5, 'Handwriting', 'Write each letter while saying its sound.', '/writing/handwriting/', 'Print');
      if (handDay && (st >= 3 || (st === 2 && day === 5))) add('afternoon', 'w-dict', 'together', 5, 'Dictation' + (reading && reading.book && reading.book.book ? ': ' + reading.book.book.Cover : ''), 'You say it; they write it; then they check it against the book and fix it themselves.', '/writing/dictation/', 'Open');
      if (day === 3 && !nov) add('afternoon', 'desk', st === 1 ? 'together' : 'alone', 10, toldTitle ? 'Write it back: ' + toldTitle : 'Story Desk',
        (toldTitle ? 'Last night\'s story. ' : '') + (st === 1 ? 'Draw the best part and tell it.' : st === 2 ? 'Draw it, put words on it, and write a sentence.' : 'A story board: beginning, middle and end.'),
        '/writing/story-desk/' + (toldTitle ? '?title=' + encodeURIComponent(toldTitle) : ''), 'Open');
      // Saturday: Friday night's fable, written back (fables are where the old writing lessons began); or a story of their own
      if (day === 6) add('afternoon', 'desk', st === 1 ? 'together' : 'alone', 10, toldTitle ? 'Write it back: ' + toldTitle : 'Story Desk: a story of their own',
        (toldTitle ? 'Last night\'s fable. ' : '') + (st === 1 ? 'Draw it and tell it.' : st === 2 ? 'Draw it, put words on it, and write a sentence.' : 'A story board, then print it as a little book.'),
        '/writing/story-desk/' + (toldTitle ? '?title=' + encodeURIComponent(toldTitle) : ''), 'Open');
    } else {
      const ex = EXERCISES[st][Math.floor(wk * 2 + (day === 4 ? 1 : 0)) % EXERCISES[st].length];
      // Writing Table (high school: Mondays only, beside the weekly essay); an exercise if its lessons cannot be loaded
      const l = ctx && ctx.lesson;
      const gb = ctx && ctx.gb;
      if (gb) {
        // the Great Books track: read each weekday with the audio and a pencil; in a reading's last week, talk it over on Wednesday and write on Thursday
        const b = gb.book;
        const wk = gb.weeks > 1 ? ` Week ${Math.min(gb.week, gb.weeks)} of ${gb.weeks}.` : '';
        if (b && day >= 1 && day <= 5) add('morning', 'w-gbread', 'alone', 45, 'Great Books: ' + b.title, b.author + '.' + wk + ' The book open, the recording playing, a pencil in hand: mark five things with their lines.', '/writing/great-books/', 'Open');
        // talk it over and write in the reading's last week; in the weeks before, tell the family where they are in it
        if (b && day === 3) {
          if (gb.last && b.talk) add('evening', 'w-gbtalk', 'together', 15, 'At dinner: talk it over', b.talk, '/writing/great-books/', 'Open');
          else if (!gb.last) add('evening', 'w-gbtalk', 'together', 10, 'At dinner: where are you in it?', 'They tell what has happened so far in ' + b.title + ', and read one passage they marked.', '/writing/great-books/', 'Open');
        }
        if (b && day === 4 && gb.last) add('afternoon', 'w-gbessay', 'alone', 45, 'Write: ' + b.title, b.question, '/writing/great-books/', 'Open');
        if (!b && gb.finished && day === 1) add('afternoon', 'w-gbessay', 'alone', 45, 'Great Books: the year\'s best essays', 'Every reading is written. Choose the best three, revise them, and bind them.', '/writing/great-books/', 'Open');
      }
      const hs = st >= 10;
      // high school on its own track: the weekly essay on Thursdays comes from the exercises, on the family's own reading
      if (hs && !gb && !nov && day === 4) add('afternoon', 'w-ex', 'alone', 30, 'Writing: ' + ex[0], ex[1], null, null);
      if (!nov && (day === 1 || (day === 4 && !hs))) {
        if (l || (ctx && ctx.finished)) add('afternoon', 'w-table', hs ? 'alone' : 'together', hs ? 30 : 15, ctx.finished ? 'Writing Table: go back over a favourite' : 'Writing Table: ' + l.title,
          ctx.finished ? 'Every lesson in this stage is done. Choose one to do again.' : 'Lesson ' + l.n + (hs ? '. One a week; many take two or three.' : '. You start it together; they write on their own.'), '/writing/table/', 'Open');
        else if (!gb) add('afternoon', 'w-ex', 'alone', st <= 9 ? 15 : 30, 'Writing: ' + ex[0], ex[1], null, null);
      }
      if (nov && day >= 1 && day <= 5) add('afternoon', 'w-nov', 'alone', st <= 7 ? 15 : st <= 9 ? 25 : 40, 'November novel', `Toward ${N.goal.toLocaleString()} ${N.unit}: ${N.what}. Write first; count after.`, '/writing/november/', 'Open');
      if (day === 2) add('afternoon', 'w-copy', 'alone', 5, 'Commonplace book', 'Copy one sentence worth keeping from what they are reading, by hand, with where it came from.', null, null);
      if (day === 6) add('afternoon', 'desk', 'alone', 20, 'A story of their own', 'On paper, or in Story Desk. Finished pieces go on the shelf.', '/writing/story-desk/', 'Open');
    }
    if (poem && (day === 1 || (day === 4 && st < 10))) add('anytime', 'w-poem', 'together', 2, 'Poem of the month: ' + poem.title, st <= 2 ? 'Say it together until they can say it with you.' : st <= 5 ? 'Say it together; on Thursday they copy a line.' : 'Say it by heart, then try this month\'s form.', '/writing/poems/', 'Open');
    if (day === 5 && letterWeek) add('afternoon', 'w-letter', 'together', 10, st === 1 ? 'A card for someone' : 'A letter', st === 1 ? 'They draw it and sign their name. Mail it or hand it over.' : st <= 3 ? 'A short letter to someone they love. Address the envelope together and post it.' : 'A real letter to a real person, mailed. Log it in the Letter Box.', '/writing/letters/', 'Open');
    // what is done on paper, not on a screen, even when it has a page to open (Today counts screen time from this)
    const PAPER = ['w-gbread', 'w-gbessay', 'w-gbtalk', 'w-table', 'w-nov', 'w-ex', 'w-copy', 'w-dict', 'hand', 'w-letter', 'w-poem', 'w-talk'];
    items.forEach(i => { if (PAPER.includes(i.key) && !(i.key === 'w-nov' && st >= 10)) i.paper = true; });
    return items;
  }

  function note(kid) {
    const n = esc(kid.name), st = stageOf(kid);
    if (new Date().getMonth() === 10) return `<b>Writing:</b> it is November, the month for a story or a novel. ${n}'s goal is ${NOVEMBER[st].goal.toLocaleString()} ${NOVEMBER[st].unit}: ${esc(NOVEMBER[st].what)}. <a href="/writing/november/">The November page</a> keeps the count.`;
    if (st <= 5) return `<b>Writing</b> follows the reading stage until ${n} is a Reader. A <a href="/writing/table/">Writing Table</a> lesson on Mondays and Thursdays, in order; a lesson can take two days. Every piece starts out loud: they say it, then write as much as their hand can.`;
    if (st >= 10 && kid.track !== 'own') return `<b>Writing: stage ${st}, ${esc(LFFamily.writingStageName(st))}, on the Great Books track.</b> A reading at a time from <a href="/writing/great-books/">Great Books</a>, a week or more each: read with the audio and a pencil, then in its last week talk it over on Wednesday and write the answer on Thursday. On Mondays, a <a href="/writing/table/">Writing Table</a> lesson for the other makings. Choose another track in <a href="/family/">Our family</a>.`;
    if (st >= 10) return `<b>Writing: stage ${st}, ${esc(LFFamily.writingStageName(st))}, on your own reading.</b> A <a href="/writing/table/">Writing Table</a> lesson on Mondays, and an essay on Thursdays from what they are reading. Choose the Great Books track in <a href="/family/">Our family</a>.`;
    if (TABLE_STAGES.includes(st)) return `<b>Writing: stage ${st}, ${esc(LFFamily.writingStageName(st))}.</b> A <a href="/writing/table/">Writing Table</a> lesson on Mondays and Thursdays, in order. When they can do the stage's work on their own (the last lesson says what that looks like), move them to stage ${st + 1} in <a href="/family/">Our family</a>.`;
    return `<b>Writing: stage ${st}, ${esc(LFFamily.writingStageName(st))}.</b> A writing exercise on Mondays and Thursdays. Change the writing stage in <a href="/family/">Our family</a>.`;
  }

  // the tools a family can leave out, or pick on their own; key = the plan item's key
  const TOOLS = [
    { key: 'w-table', name: 'Writing Table', what: 'together, on paper, Mondays and Thursdays (Mondays in high school), stages 1–13' },
    { key: 'hand', name: 'Handwriting Sheets', what: 'together, printed, Tuesdays (and some Fridays at stage 1), stages 1–2' },
    { key: 'w-dict', name: 'Dictation', what: 'together, on paper, Tuesdays and some Fridays, stages 2–5' },
    { key: 'desk', name: 'Story Desk', what: 'drawing and writing stories, a screen' },
    { key: 'w-poem', name: 'Poem of the month', what: 'together, said aloud, twice a week' },
    { key: 'w-letter', name: 'Letters', what: 'together, on paper and mailed, every other Friday' },
    { key: 'w-nov', name: 'November', what: 'a story or a novel each November' },
    { key: 'w-ex', name: 'Writing exercises', what: 'on their own, on paper, Thursdays in high school on your own track' },
    { key: 'w-copy', name: 'Commonplace book', what: 'on paper, Tuesdays, stages 6–13' },
    { key: 'w-gbread', name: 'Great Books reading', what: 'on their own, with audio and a pencil, weekdays, high school' },
    { key: 'w-gbtalk', name: 'Great Books talk', what: 'together, at dinner, Wednesdays, high school' },
    { key: 'w-gbessay', name: 'Great Books essay', what: 'on their own, on paper, Thursday of each reading\'s last week, high school' }
  ];

  window.LFWriting = { load, plan, note, stageOf, poemOf, TALKS, EXERCISES, NOVEMBER, TOOLS, TABLE_STAGES };
})();
