# Builds index.html: printable handwriting sheets for each Sound Studio letter group,
# using the single-stroke Hershey "futural" letters (single-story a and g). Requires: pip install Hershey-Fonts
from HersheyFonts import HersheyFonts
import math
f = HersheyFonts(); f.load_default_font('futural'); f.normalize_rendering(100)
GROUPS = [['m', 's', 'a', 't'], ['b', 'c', 'i', 'f'], ['n', 'o', 'h', 'd'], ['g', 'l', 'e', 'p'], ['r', 'u', 'j', 'k'], ['w', 'y', 'v'], ['z', 'x', 'qu']]
WORDS = [['sat', 'mat'], ['fit', 'cab'], ['hot', 'hand'], ['pet', 'leg'], ['run', 'jug'], ['web', 'van'], ['zip', 'box', 'quit']]
SC = 1.0             # pixels per font unit
ROW_H = 116          # 100 units tall (descender 0 .. ascender 100) plus air
def strokes(text):
    return [list(s) for s in f.strokes_for_text(text)]
def ordered(ch):
    st = strokes(ch)
    if ch in 'adgq': st = st[1:] + st[:1]          # circle first, then the line
    if ch in 'ij': st = st[1:] + st[:1]            # line first, dot last
    return st
def width(st):
    xs = [p[0] for s in st for p in s]; return min(xs), max(xs)
def guides(w, y):
    def Y(u): return y + (100 - u) * SC + 8
    return (f'<line x1="0" x2="{w}" y1="{Y(100):.1f}" y2="{Y(100):.1f}" class="g1"/>'
            f'<line x1="0" x2="{w}" y1="{Y(75):.1f}" y2="{Y(75):.1f}" class="gm"/>'
            f'<line x1="0" x2="{w}" y1="{Y(25):.1f}" y2="{Y(25):.1f}" class="gb"/>'
            f'<line x1="0" x2="{w}" y1="{Y(0):.1f}" y2="{Y(0):.1f}" class="g1"/>')
def path(st, dx, y, cls):
    out = []
    for s in st:
        pts = ' '.join(f'{dx + p[0] * SC:.1f},{y + (100 - p[1]) * SC + 8:.1f}' for p in s)
        out.append(f'<polyline points="{pts}" class="{cls}"/>')
    return ''.join(out)
def segdist(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy)))
    return math.dist(p, (ax + t * dx, ay + t * dy))
def starts(st, dx, y):
    out = []; n = 0; prev = []
    for s in st:
        # a stroke that begins on ink already drawn is a retrace (down, back up and over), not a new start
        if prev and min(segdist(s[0], a, b) for a, b in prev) < 5: prev += list(zip(s, s[1:])); continue
        n += 1; prev += list(zip(s, s[1:]))
        x0, y0 = dx + s[0][0] * SC, y + (100 - s[0][1]) * SC + 8
        if len(s) > 1:
            k = 1
            while k < len(s) - 1 and math.dist(s[0], s[k]) < 6: k += 1
            x1, y1 = dx + s[k][0] * SC, y + (100 - s[k][1]) * SC + 8
            a = math.atan2(y1 - y0, x1 - x0); L = 20
            ex, ey = x0 + L * math.cos(a), y0 + L * math.sin(a)
            h1 = (ex - 7 * math.cos(a - 0.5), ey - 7 * math.sin(a - 0.5)); h2 = (ex - 7 * math.cos(a + 0.5), ey - 7 * math.sin(a + 0.5))
            out.append(f'<path d="M{x0:.1f},{y0:.1f} L{ex:.1f},{ey:.1f} M{h1[0]:.1f},{h1[1]:.1f} L{ex:.1f},{ey:.1f} L{h2[0]:.1f},{h2[1]:.1f}" class="arr"/>')
        out.append(f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="9" class="dot"/><text x="{x0:.1f}" y="{y0 + 4.5:.1f}" class="num">{n}</text>')
    return ''.join(out)
W = 720
def letter_row(ch):
    st = ordered(ch) if len(ch) == 1 else strokes(ch)
    lo, hi = width(st); gw = (hi - lo) * SC
    parts = [guides(W, 0)]
    x = 14 - lo * SC
    parts.append(path(st, x, 0, 'model') + (starts(st, x, 0) if len(ch) == 1 else ''))
    x += gw + 46
    for _ in range(5):
        if x + gw > W - 10: break
        parts.append(path(st, x, 0, 'trace')); x += gw + 30
    return f'<svg viewBox="0 0 {W} {ROW_H}" class="row" role="img" aria-label="Letter {ch}: a model with numbered starting points, then letters to trace">{"".join(parts)}</svg>'
def word_row(words):
    parts = [guides(W, 0)]; x = 14
    for w in words:
        st = strokes(w); lo, hi = width(st)
        parts.append(path(st, x - lo * SC, 0, 'trace')); x += (hi - lo) * SC + 70
    return f'<svg viewBox="0 0 {W} {ROW_H}" class="row" role="img" aria-label="Words to trace: {", ".join(words)}">{"".join(parts)}</svg>'
def blank_row():
    return f'<svg viewBox="0 0 {W} {ROW_H}" class="row" aria-hidden="true">{guides(W, 0)}</svg>'
GN = ['1', '2', '3', '4', '5', '6', '6, continued']
sheets = []
for i, (g, ws) in enumerate(zip(GROUPS, WORDS), 1):
    rows = ''.join(f'<div class="lt"><span class="say">Say <b>/{c}/</b> as you write it</span>{letter_row(c)}</div>' for c in g)
    sheets.append(f'''<section class="sheet" id="g{i}">
<div class="sheet-head"><h2>Letter group {GN[i-1]}: {' '.join(g)}</h2><span class="name">Name: ______________________</span></div>
{rows}
<div class="lt"><span class="say">Now trace whole words, saying each sound</span>{word_row(ws)}</div>
<div class="lt"><span class="say">Write them on your own</span>{blank_row()}</div>
<p class="noprint"><button data-print="g{i}">Print this sheet</button></p>
</section>''')
html = open('template.html').read().replace('<!--SHEETS-->', '\n'.join(sheets)).replace('<!--NAV-->', ''.join(f'<a class="btn" href="#g{i}">{" ".join(g)}</a>' for i, g in enumerate(GROUPS, 1)))
open('index.html', 'w').write(html)
print('ok', len(sheets))
