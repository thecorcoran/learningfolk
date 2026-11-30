// Rebuilds books.json from Little Books (../../little-books/book-data.js): stages 2-5, in shelf order.
// Run: node build_books.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../little-books/book-data.js'), 'utf8').replace(/^const /gm, 'var ');
eval(src);
const pick = (books, order) => (order || Object.keys(books)).map(id => {
  const b = books[id];
  return { id, title: b.Cover, focus: b.Focus, pages: [1, 2, 3, 4, 5, 6].map(i => b['Story' + i]).filter(Boolean) };
});
const out = { '2': pick(learnToReadBooks), '3': pick(blendsAndSegmentsBooks), '4': pick(advancedPhonicsBooks, shelfOrder.advancedPhonicsBooks), '5': pick(tier5Books) };
fs.writeFileSync(path.join(__dirname, 'books.json'), JSON.stringify(out));
console.log(Object.entries(out).map(([k, v]) => k + ':' + v.length).join(' '));
