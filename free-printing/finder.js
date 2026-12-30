// The library finder, shared by /free-printing/ and the River page.
// The page has a form #lib-f (with #zip) and an empty #lib-out. With data-ten on the form, each answer
// also says how far the printing goes toward ten questions of the River. Only the first two digits of
// a ZIP code are asked for: there is one file for each in /free-printing/near/.
(function () {
  'use strict';
  var lf = document.getElementById('lib-f'), lo = document.getElementById('lib-out');
  if (!lf || !lo) return;
  var TEN = lf.hasAttribute('data-ten') ? 48 : 0; // printed sides in ten questions, Grades 6 and up, on 8½ × 11
  var FREE = null, NEAR = {};
  lf.hidden = false;
  function add(p, tag, text, href) { var e = document.createElement(tag); if (text) e.textContent = text; if (href) e.href = href; p.appendChild(e); return e; }
  function say(p, text) { p.appendChild(document.createTextNode(text)); }
  function enough(sides, per) {
    if (!TEN) return sides ? '' : 'Ask how many pages that is.';
    if (!sides) return 'Ask how many pages that is. Ten questions take 48.';
    if (sides >= TEN) return per === 'day' ? 'Ten questions take 48, so one visit covers them.'
      : sides > 2 * TEN ? 'Ten questions take 48, so that covers a month of math with plenty left over.' : 'Ten questions take 48, so one ' + per + '’s allowance covers them.';
    var n = Math.ceil(TEN / sides);
    if (per === 'day') return n <= 5 ? 'Ten questions take 48, so ' + n + ' visits cover them, and they last about a month.' : 'Ten questions take 48, so you could print a question or so at each visit.';
    return n <= 4 ? 'Print ten questions over ' + n + ' weeks. They last about a month, so you’d keep up.' : 'Ten questions would take ' + n + ' weeks to print free, and they last about a month. You’d pay for a few pages.';
  }
  function askThem(name) {
    var q = add(lo, 'p'); q.className = 'askthem';
    add(q, 'b', 'What to ask: '); say(q, '“How much can I print free with a card? Does each side count as a page? Do you print on 8½\u00a0×\u00a014 or 11\u00a0×\u00a017?”');
    var t = add(lo, 'p'), a = add(t, 'a', 'Tell us what they say', '/free-printing/#library=' + encodeURIComponent(name || '')); a.className = 'tell';
    say(t, ', and we’ll add it here for the next family.');
  }
  function paper(v) { return { Yes: 'yes', No: 'no', Ask: 'ask them', 'Yes*': 'yes, from a library computer' }[v] || v; }
  function look(zip, near) {
    lo.textContent = '';
    var ids = near && near.zips[zip];
    if (!ids) { add(lo, 'p', 'We don’t have that ZIP code. Try one next to it, or ask your library.'); askThem(); return; }
    var ul = add(lo, 'ul'), ask = '', known = false; ul.className = 'near';
    ids.forEach(function (id) {
      var li = add(ul, 'li'), F = FREE.libs[id], L = near.libs[id], p;
      if (F) {
        known = true;
        add(add(li, 'h3'), 'a', F.name || L[0], F.url); p = add(li, 'p');
        if (F.say) {
          add(p, 'b', F.say); say(p, (/[$¢]/.test(F.say) && F.sides ? ', about ' + F.sides + ' sides. ' : '. ') + enough(F.sides, F.per));
          if (F.legal) add(li, 'p', '8½\u00a0×\u00a014: ' + paper(F.legal) + '. 11\u00a0×\u00a017: ' + paper(F.tabloid) + '.').className = 'small';
        } else p.textContent = 'We didn’t find free printing here. ' + (F.cost ? 'It’s ' + F.cost + (TEN ? ', so ten questions would be about ' + F.ten : '') + '.' : 'It charges for printing, so ask what a page costs.');
      } else {
        add(li, 'h3', L[0]); ask = ask || L[0];
        p = add(li, 'p', 'We haven’t checked what this one prints free. ');
        if (L[1]) { say(p, 'Call and ask: '); add(p, 'a', L[1], 'tel:+1' + L[1].replace(/-/g, '')); say(p, '. '); }
        add(p, 'a', 'Search for its printing page', 'https://duckduckgo.com/?q=' + encodeURIComponent(L[0] + ' ' + id.slice(0, 2) + ' printing'));
      }
    });
    var note = (known ? 'Checked on the library’s website, ' + FREE.checked + '. Libraries change these, so look before you go. ' : '') + (ids.length > 1 ? 'Ask which of these will give you a card.' : '');
    if (note) add(lo, 'p', note).className = 'small note';
    if (ask) askThem(ask);
  }
  function get(u) { return fetch(u).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw 0; return r.json(); }); }
  lf.onsubmit = function (e) {
    e.preventDefault(); var zip = document.getElementById('zip').value.trim().slice(0, 5), two = zip.slice(0, 2);
    if (!/^\d{5}$/.test(zip)) { lo.textContent = ''; add(lo, 'p', 'Please type a five-digit ZIP code.'); return; }
    Promise.all([FREE || get('/free-printing/libraries.json'), NEAR[two] || get('/free-printing/near/' + two + '.json')])
      .then(function (d) { FREE = d[0]; NEAR[two] = d[1]; look(zip, d[1]); })
      .catch(function () { lo.textContent = 'The list didn’t load. Please try again when you’re online.'; });
  };
})();
