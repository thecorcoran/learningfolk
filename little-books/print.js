// Makes a little book: one sheet of US Letter (landscape) that folds into eight pages.
// Each story page has a frame for the child's own picture above large, phrase-broken text.
// The front cover has "Read by" and "Pictures by"; the back cover is a note for the grown-up and, in reading books
// from stage 2 on, "Now your page": wide lines where the child writes a sentence of their own (Writing Folk).
// Needs vendor/pdf-lib.min.js and vendor/fontkit.umd.min.js; uses Andika (SIL, OFL) when it loads.
// @ts-nocheck

// Fonts load relative to this script, so other Reading Folk pages (Story Desk) can use it too.
const LB_BASE = (document.currentScript && document.currentScript.src) ? new URL('.', document.currentScript.src).href : '';
const LB_FONTS = {};
async function lbFontBytes(name) {
  if (!(name in LB_FONTS)) {
    LB_FONTS[name] = fetch(LB_BASE + 'vendor/' + name + '.ttf').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
  }
  return LB_FONTS[name];
}

async function downloadPDF(book, bookKey, bookType) {
  try {
    const { PDFDocument, rgb, StandardFonts, degrees } = PDFLib;
    const doc = await PDFDocument.create();
    doc.setTitle(book.Cover || 'Little book');
    doc.setCreator('Little Books · Learning Folk');
    const W = 792, H = 612, CW = W / 4, CH = H / 2, M = 16;
    const page = doc.addPage([W, H]);

    let reg, bold;
    const [rb, bb] = await Promise.all([lbFontBytes('Andika-Regular'), lbFontBytes('Andika-Bold')]);
    if (rb && bb && typeof fontkit !== 'undefined') {
      doc.registerFontkit(fontkit);
      reg = await doc.embedFont(rb, { subset: true });
      bold = await doc.embedFont(bb, { subset: true });
    } else {
      reg = await doc.embedFont(StandardFonts.Helvetica);
      bold = await doc.embedFont(StandardFonts.HelveticaBold);
    }
    const INK = rgb(0.17, 0.17, 0.17), SOFT = rgb(0.55, 0.55, 0.55), FRAME = rgb(0.78, 0.76, 0.72), GUIDE = rgb(0.82, 0.82, 0.82);
    const isLetters = String(bookType) === '1' || !!book.Draw1;

    // fold and cut guides (unchanged imposition)
    for (let c = 1; c < 4; c++) page.drawLine({ start: { x: c * CW, y: 0 }, end: { x: c * CW, y: H }, thickness: 0.5, color: GUIDE, dashArray: [2, 3] });
    page.drawLine({ start: { x: 0, y: CH }, end: { x: CW, y: CH }, thickness: 0.5, color: GUIDE, dashArray: [2, 3] });
    page.drawLine({ start: { x: 3 * CW, y: CH }, end: { x: 4 * CW, y: CH }, thickness: 0.5, color: GUIDE, dashArray: [2, 3] });
    page.drawLine({ start: { x: CW, y: CH }, end: { x: 3 * CW, y: CH }, thickness: 1.2, color: rgb(0.25, 0.25, 0.25), dashArray: [4, 4] });

    // Top row: pages 4-7 upside down; bottom row: 3, 2, back cover, front cover.
    const LAYOUT = ['4', '5', '6', '7', '3', '2', 'back', 'cover'];
    function cell(name) {
      const i = LAYOUT.indexOf(name), col = i % 4, row = Math.floor(i / 4);
      const x0 = col * CW, y0 = row === 0 ? CH : 0, rot = row === 0;
      // local (lx, ly) from the cell's own bottom-left, as the reader holds the page
      const at = (lx, ly) => rot ? { x: x0 + CW - lx, y: y0 + CH - ly } : { x: x0 + lx, y: y0 + ly };
      const r = degrees(rot ? 180 : 0);
      return {
        text(str, lx, ly, font, size, color = INK) { const p = at(lx, ly); page.drawText(str, { x: p.x, y: p.y, font, size, color, rotate: r }); },
        centered(str, cy, font, size, color = INK) { const w = font.widthOfTextAtSize(str, size); this.text(str, (CW - w) / 2, cy, font, size, color); },
        frame(lx, ly, w, h) { const p = at(lx, ly); page.drawRectangle({ x: p.x, y: p.y, width: w, height: h, borderColor: FRAME, borderWidth: 1, borderDashArray: [3, 3], rotate: r }); },
        image(img, lx, ly, w, h) {
          const sc = Math.min(w / img.width, h / img.height), iw = img.width * sc, ih = img.height * sc;
          const bx = lx + (w - iw) / 2, by = ly + (h - ih) / 2, p = at(bx, by);
          page.drawImage(img, { x: p.x, y: p.y, width: iw, height: ih, rotate: r });
        },
        rule(lx, ly, w) { const a = at(lx, ly), b = at(lx + w, ly); page.drawLine({ start: a, end: b, thickness: 0.6, color: SOFT }); }
      };
    }

    // Break text into lines that fit, preferring breaks at punctuation and avoiding a lone last word.
    function lines(str, font, size, maxW) {
      const words = String(str).split(/\s+/).filter(Boolean), n = words.length;
      if (!n) return [];
      const width = (a, b) => font.widthOfTextAtSize(words.slice(a, b).join(' '), size);
      let best = null;
      const maxLines = Math.min(5, n);
      for (let k = 1; k <= maxLines && !best; k++) {
        // all ways to cut n words into k lines (n is small)
        const cuts = [];
        (function rec(start, left, acc) {
          if (left === 1) { cuts.push([...acc, n]); return; }
          for (let e = start + 1; e <= n - left + 1; e++) rec(e, left - 1, [...acc, e]);
        })(0, k, []);
        for (const c of cuts) {
          let s = 0, ok = true, widths = [], score = 0;
          for (const e of c) { const w = width(s, e); if (w > maxW) { ok = false; break; } widths.push(w); if (e < n && !/[.,!?;:"]$/.test(words[e - 1])) score += 4; s = e; }
          if (!ok) continue;
          if (k > 1 && c[k - 1] - c[k - 2] === 1) score += 10;
          score += (Math.max(...widths) - Math.min(...widths)) / 20;
          if (!best || score < best.score) best = { score, c };
        }
      }
      if (!best) return null;
      let s = 0; return best.c.map(e => { const l = words.slice(s, e).join(' '); s = e; return l; });
    }
    function fit(str, font, maxSize, minSize, maxW, maxH, lead = 1.3) {
      for (let size = maxSize; size >= minSize; size -= 1) {
        const ls = lines(str, font, size, maxW);
        if (ls && ls.length * size * lead <= maxH) return { size, ls, lead };
      }
      return { size: minSize, ls: lines(str, font, minSize, maxW * 1.5) || [String(str)], lead };
    }
    function block(c, str, font, maxSize, minSize, top, bottom, color = INK, lead = 1.3) {
      const f = fit(str, font, maxSize, minSize, CW - 2 * M - 4, top - bottom, lead);
      const h = f.ls.length * f.size * lead;
      let y = bottom + (top - bottom + h) / 2 - f.size;
      f.ls.forEach(l => { c.centered(l, y, font, f.size, color); y -= f.size * lead; });
    }

    // story pages 2-7
    const FRAME_TOP = CH - M, FRAME_BOTTOM = CH * 0.42;
    for (let i = 1; i <= 6; i++) {
      const c = cell(String(i + 1));
      const text = book['Story' + i] || '';
      c.frame(M, FRAME_BOTTOM, CW - 2 * M, FRAME_TOP - FRAME_BOTTOM);
      const pic = book.Images && book.Images[i - 1];
      if (pic) c.image(await doc.embedPng(pic), M + 3, FRAME_BOTTOM + 3, CW - 2 * M - 6, FRAME_TOP - FRAME_BOTTOM - 6);
      if (isLetters) {
        const big = /→/.test(text) ? 26 : 46;
        block(c, text, bold, big, 18, FRAME_BOTTOM - 8, CH * 0.17, INK, 1.1);
        if (book['Draw' + i]) block(c, book['Draw' + i], reg, 10, 8, CH * 0.17, M + 12, SOFT, 1.25);
      } else {
        block(c, text, reg, 24, 14, FRAME_BOTTOM - 8, M + 14);
      }
      const num = String(i + 1), nw = reg.widthOfTextAtSize(num, 8);
      c.text(num, i % 2 ? CW - M - nw : M, M - 6, reg, 8, SOFT);
      if (i === 6) c.centered(book.TheEnd || 'The End', M - 6, reg, 8, SOFT);
    }

    // front cover
    const cov = cell('cover');
    block(cov, book.Cover || 'My Little Book', bold, 22, 12, CH - M, CH - M - 70, INK, 1.15);
    cov.frame(M + 8, CH * 0.30, CW - 2 * M - 16, CH - M - 78 - CH * 0.30);
    if (book.CoverImage) cov.image(await doc.embedPng(book.CoverImage), M + 11, CH * 0.30 + 3, CW - 2 * M - 22, CH - M - 84 - CH * 0.30);
    const byA = book.ByLabel || 'Read by', byB = book.ByLabel2 || 'Pictures by';
    cov.text(byA, M, CH * 0.20, reg, 10); cov.rule(M + reg.widthOfTextAtSize(byA, 10) + 6, CH * 0.20 - 2, CW - 2 * M - reg.widthOfTextAtSize(byA, 10) - 6);
    if (book.ByName) cov.text(book.ByName, M + reg.widthOfTextAtSize(byA, 10) + 10, CH * 0.20 + 1, bold, 11);
    cov.text(byB, M, CH * 0.10, reg, 10); cov.rule(M + reg.widthOfTextAtSize(byB, 10) + 6, CH * 0.10 - 2, CW - 2 * M - reg.widthOfTextAtSize(byB, 10) - 6);
    if (book.ByName) cov.text(book.ByName, M + reg.widthOfTextAtSize(byB, 10) + 10, CH * 0.10 + 1, bold, 11);

    // back cover: a note for the grown-up
    const back = cell('back');
    let y = CH - M - 12;
    back.text(book.BackTitle || 'For the grown-up', M, y, bold, 11); y -= 18;
    const notes = (typeof bookNotes !== 'undefined' && bookNotes[bookKey]) || null;
    const paras = [];
    if (book.Back) {
      paras.push(...book.Back);
    } else if (isLetters && book.Grown) {
      paras.push(book.Grown);
      paras.push('Read this book together. Your child draws a picture on each page.');
    } else {
      if (book.Focus) paras.push('This book practices: ' + book.Focus + '.');
      if (notes && notes.heart.length) paras.push('Heart words to look at together first: ' + notes.heart.map(w => w === 'i' ? 'I' : w).join(', ') + '.');
      paras.push('Your child reads each page while you sit beside them. If a word is tricky, point under it and say "Sound it out." Help with a heart word if they need it.');
      paras.push('Then they draw a picture for each page, and on the last day write a sentence of their own below, using words from the book.');
    }
    // "Now your page": only in reading books (not letter books, and not books with their own back note, like Story Desk's)
    const ownPage = !isLetters && !book.Back;
    const NS = ownPage ? 7.5 : 8.5, NL = ownPage ? 10 : 11.5;
    const maxW = CW - 2 * M;
    for (const p of paras) {
      const ws = p.split(' '); let line = '';
      for (const w of ws) {
        const t = line ? line + ' ' + w : w;
        if (reg.widthOfTextAtSize(t, NS) > maxW) { back.text(line, M, y, reg, NS, ownPage ? SOFT : INK); y -= NL; line = w; } else line = t;
      }
      if (line) { back.text(line, M, y, reg, NS, ownPage ? SOFT : INK); y -= NL; }
      y -= 4;
    }
    if (ownPage) {
      const bottom = M + 14, top = y - 6;
      // wide lines (about 1 cm apart) for a young child's writing; as many as fit, up to three
      const LINE = 30, n = Math.min(3, Math.floor((top - 30 - bottom) / LINE) + 1);
      if (n >= 2) {
        back.text('Now your page', M, top - 11, bold, 11);
        back.text('Your own sentence, with words from this book.', M, top - 23, reg, 7.5, SOFT);
        for (let k = 0; k < n; k++) back.rule(M, bottom + k * LINE, CW - 2 * M);
      }
    }
    back.text('Little Books · learningfolk.com', M, M, reg, 7.5, SOFT);

    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = bookKey + '.pdf'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } catch (error) {
    console.error('Little book could not be made:', error);
    window.dispatchEvent(new CustomEvent('lf-print-failed'));
  }
}
