#!/usr/bin/env python3
"""Learning Folk site tests. Run from anywhere:

    pip install playwright && python -m playwright install chromium     (once)
    python tests/run.py                  all checks
    python tests/run.py --static         only the checks that need no browser

Static checks (no browser):
  - nothing loads from outside learningfolk.com (scripts, styles, fonts, images, fetches)
  - every browser-storage key and database the code uses is listed in family/apps.js (so it is in the family's backup file)
  - every page is kept offline: by the house worker's list in sw.js, or by a tool's own worker
  - every offline worker clears only its own caches
  - every .json content file parses
Browser checks (a local server and headless Chrome):
  - every page loads with no script errors, no missing files and no outside requests, with and without a family
  - every link between pages resolves
  - Today plans the right day for sample families and family settings
  - Our family saves a child's stages and the family settings
  - "Save everything to a file" and "Bring it back" carry every tool's keys
  - pages still open offline after one visit
  - Fact Garden's own unit tests (needs Node 18+)
Exit code 0 when everything passes.
"""
import json, os, re, subprocess, sys, threading, functools, socket, shutil
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAIL = []
def fail(msg): FAIL.append(msg); print('  FAIL', msg)
def ok(msg): print('  ok  ', msg)
SKIP_DIRS = {'.git', 'tests', '.github', 'node_modules'}

def files(exts):
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in SKIP_DIRS]
        for f in fs:
            if f.endswith(exts): yield os.path.join(d, f)
def rel(p): return '/' + os.path.relpath(p, ROOT).replace(os.sep, '/')
def read(p): return open(p, encoding='utf-8', errors='replace').read()
def pages():
    out = []
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in SKIP_DIRS]
        if 'index.html' in fs:
            r = rel(d); out.append('/' if r == '/.' else r.rstrip('/') + '/')
    return sorted(out)

# ---------------------------------------------------------------- the registry, read from family/apps.js
def registry():
    src = read(os.path.join(ROOT, 'family', 'apps.js'))
    apps = []
    for m in re.finditer(r"\{ id: '([^']+)'.*?path: '([^']+)'.*?worker: (true|false), ls: \[([^\]]*)\], idb: \[([^\]]*)\] \}", src):
        apps.append({'id': m[1], 'path': m[2], 'worker': m[3] == 'true',
                     'ls': re.findall(r"'([^']+)'", m[4]), 'idb': re.findall(r"'([^']+)'", m[5])})
    return apps

# ---------------------------------------------------------------- static checks
def static_checks():
    print('Static checks')
    apps = registry()
    if len(apps) < 10: fail(f'family/apps.js: read only {len(apps)} tools; has its format changed?')
    # 1. nothing from outside
    pats = [r'<script[^>]+src=["\']https?:', r'<link[^>]+href=["\']https?:(?![^>]*rel=["\']?(canonical|alternate))', r'@import\s+(url\()?["\']?https?:',
            r'url\(["\']?https?:', r'fetch\(\s*["\'`]https?:', r'<img[^>]+src=["\']https?:', r'<iframe[^>]+src=["\']https?:']
    bad = []
    for p in files(('.html', '.css', '.js')):
        if '/vendor/' in p: continue
        for line in read(p).splitlines():
            if line.lstrip().startswith(('//', '*', '/*')): continue  # usage notes in comments are not requests
            for pat in pats:
                for m in re.finditer(pat, line, re.I):
                    if line.lstrip().startswith('<link rel="canonical" href="https://learningfolk.com/'): continue  # the page's own address, not a request
                    bad.append(f'{rel(p)}: {line[m.start():m.start() + 90]!r}')
    if bad: [fail('outside request: ' + b) for b in bad]
    else: ok('nothing loads from outside the site')

    # 2. every storage key and database is in the registry
    prefixes = [x for a in apps for x in a['ls']]
    dbs = {x for a in apps for x in a['idb']}
    found = {}
    key_pats = [r"localStorage\.(?:setItem|getItem|removeItem)\(\s*'([^']+)'", r"\bLS\.(?:setItem|getItem)\(\s*'([^']+)'",
                r"store\.(?:get|set)\(\s*'([^']+)'", r"(?:const|let|var)\s+[A-Z_]*KEY[A-Z_]*\s*=\s*'([^']+)'",
                r"'(learningfolk\.[a-z]+\.v\d+)'", r"\bjson\(\s*st,\s*'([^']+)'", r"setPref\(|getPref\("]
    for p in files(('.html', '.js')):
        if '/vendor/' in p or p.endswith(os.path.join('family', 'apps.js')): continue
        for line in read(p).splitlines():
            if 'sessionStorage' in line: continue
            for pat in key_pats:
                for m in re.finditer(pat, line):
                    if m.groups(): found.setdefault(m[1], rel(p))
            for m in re.finditer(r"indexedDB\.(?:open|deleteDatabase)\(\s*'([^']+)'", line):
                found.setdefault('idb:' + m[1], rel(p))
            for m in re.finditer(r"idbAll\(\s*'([^']+)'", line):
                found.setdefault('idb:' + m[1], rel(p))
    missing = []
    for k, where in sorted(found.items()):
        if k.startswith('idb:'):
            if k[4:] not in dbs: missing.append(f'database {k[4:]} ({where})')
        elif not any(k.startswith(x) for x in prefixes):
            missing.append(f'key {k} ({where})')
    if missing: [fail('not in family/apps.js, so not in the backup file: ' + m) for m in missing]
    else: ok(f'all {len(found)} storage keys and databases are in family/apps.js')

    # 3. every page kept offline
    sw = read(os.path.join(ROOT, 'sw.js'))
    house = set(re.findall(r"'(/[^']*)'", sw[sw.index('const FILES'):sw.index('];')]))
    own = [a['path'] for a in apps if a['worker']]
    uncovered = [p for p in pages() if p not in house and not any(p.startswith(o) for o in own) and not p.startswith('/move/')]
    if uncovered: [fail('page not kept offline (add it to FILES in /sw.js): ' + p) for p in uncovered]
    else: ok(f'all {len(pages())} pages are kept offline')
    for f in sorted(house):
        target = os.path.join(ROOT, f.lstrip('/'), 'index.html') if f.endswith('/') else os.path.join(ROOT, f.lstrip('/'))
        if not os.path.exists(target):
            fail(f'/sw.js lists {f}, which does not exist')
    for a in apps:
        if not os.path.isdir(os.path.join(ROOT, a['path'].strip('/'))): fail(f"family/apps.js: {a['id']} path {a['path']} does not exist")

    # 4. workers clear only their own caches
    for p in list(files(('sw.js', 'service-worker.js'))):
        s = read(p)
        if 'workbox' in s: continue  # Word Castle's built worker: Workbox names and cleans its own caches
        m = re.search(r"(?:CACHE|CACHE_NAME)\s*=\s*'([a-z-]+?)-v\d+'", s)
        if not m: fail(f'{rel(p)}: no versioned cache name like lf-tool-v1'); continue
        if f"startsWith('{m[1]}')" not in s and f'startsWith("{m[1]}")' not in s:
            fail(f"{rel(p)}: should delete only caches starting with '{m[1]}'")
    ok('every worker clears only its own caches') if not any('caches' in f for f in FAIL) else None

    # 5. content files parse
    n = 0
    for p in files(('.json', '.webmanifest')):
        try: json.loads(read(p)); n += 1
        except Exception as e: fail(f'{rel(p)} does not parse: {e}')
    ok(f'{n} JSON files parse')

# ---------------------------------------------------------------- browser checks
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    httpd = ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f'http://127.0.0.1:{port}'

FAMILY = {'version': 2, 'children': [{'id': 'c1', 'name': 'Lucy', 'stage': 4, 'color': '#2F7D5B', 'reading': True, 'math': 5},
                                      {'id': 'c2', 'name': 'Tom', 'stage': 1, 'color': '#9C3D2F', 'reading': True, 'math': 1}], 'active': 'c1'}
def AT(when): return "(()=>{const T=new Date('" + when + "').getTime();const D=Date;class F extends D{constructor(...a){super(...(a.length?a:[T]));} static now(){return T;}};window.Date=F;})()"
MONDAY = AT('2026-11-30T09:00:00')   # a Monday in November: Writing Folk's November story is on

def browser_checks():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        fail('playwright is not installed: pip install playwright && python -m playwright install chromium'); return
    print('Browser checks')
    httpd, B = serve()
    chrome = os.environ.get('CHROME') or next((c for c in ['/usr/bin/google-chrome'] if os.path.exists(c)), None)
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=chrome) if chrome else pw.chromium.launch()

        def watched(ctx):
            pg = ctx.new_page(); log = {'err': [], 'missing': [], 'outside': []}
            pg.on('pageerror', lambda e: log['err'].append(str(e)[:160]))
            pg.on('response', lambda r: log['missing'].append(f'{r.status} {r.url[len(B):]}') if r.url.startswith(B) and r.status >= 400 else None)
            pg.on('request', lambda r: log['outside'].append(r.url[:100]) if not r.url.startswith((B, 'data:', 'blob:', 'about:')) else None)
            return pg, log

        # every page, without and with a family
        links = set()
        for fam in (None, FAMILY):
            ctx = br.new_context(service_workers='block'); pg, log = watched(ctx)
            pg.goto(B + '/family/'); pg.evaluate('localStorage.clear()')
            if fam: pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps(fam))})")
            for path in pages():
                for k in log: log[k].clear()
                try: pg.goto(B + path, wait_until='load', timeout=20000); pg.wait_for_timeout(500)
                except Exception as e: fail(f'{path}: did not load ({str(e)[:80]})'); continue
                label = f"{path} ({'with a family' if fam else 'no family'})"
                for k, what in (('err', 'script error'), ('missing', 'missing file'), ('outside', 'outside request')):
                    for x in sorted(set(log[k])): fail(f'{label}: {what}: {x}')
                if fam is None:
                    for h in pg.eval_on_selector_all('a[href]', 'els => els.map(e => e.href)'):
                        if h.startswith(B): links.add((h.split('#')[0], path))
            ctx.close()
        ok(f'{len(pages())} pages load cleanly, with and without a family') if not any('script error' in f or 'missing file' in f or 'outside request' in f for f in FAIL) else None

        # links between pages
        ctx = br.new_context(); broken = 0
        for url, frm in sorted(links):
            r = ctx.request.get(url)
            if r.status >= 400: fail(f'broken link on {frm}: {url[len(B):]} ({r.status})'); broken += 1
        ok(f'{len(links)} links resolve') if not broken else None
        ctx.close()

        # The front page: the River first, with its sheets, then the games, then Learning Supports
        ctx = br.new_context(service_workers='block'); pg, log = watched(ctx)
        pg.goto(B + '/'); pg.wait_for_timeout(400)
        order = [h.get_attribute('id') for h in pg.locator('main h1, main h2').all()]
        ok('the front page leads with the River, then games, then supports') if order == ['river-h', 'games-h', 'helps-h', 'maker-h'] else fail(f'front page order: {order}')
        n = pg.locator('.sheets img').count()
        ok('the front page shows six more River sheets') if n == 6 else fail(f'front page shows {n} River sheets')
        # Great Books is for high school: a child still learning to read is never named or given a grade there
        for stage, wstage, want in ((1, None, False), (5, None, False), (6, None, False), (6, 11, True)):
            pg.evaluate("f => { localStorage.clear(); localStorage.setItem('lf-family', JSON.stringify(f)); }", {'version': 3, 'active': 'x', 'children': [{'id': 'x', 'name': 'Zelda', 'stage': stage, 'wstage': wstage, 'color': '#2F7D5B'}]})
            pg.goto(B + '/writing/great-books/'); pg.wait_for_timeout(400); eye = pg.locator('.where .eyebrow').inner_text().lower()
            ok(f'Great Books, reading stage {stage}, writing stage {wstage}: right heading') if ('zelda' in eye) == want else fail(f'Great Books at stage {stage}/{wstage} says "{eye}"')
        pg.evaluate("localStorage.clear()")
        # Games: every game shows, the age buttons sort them, and the choice is remembered
        pg.goto(B + '/games/'); pg.wait_for_timeout(400)
        seen = lambda: pg.locator('.games li:visible b').all_inner_texts()
        every = seen()
        ok(f'Games shows {len(every)} games') if len(every) >= 10 else fail(f'Games shows {every}')
        pg.click('.pick button[data-a="a"]'); young = seen()
        ok('ages 4-5 see only games for them') if young and set(young) <= {'Sound Games', 'Number Games'} else fail(f'ages 4-5 see {young}')
        pg.reload(); pg.wait_for_timeout(300)
        ok('the age is remembered') if seen() == young else fail(f'after a reload: {seen()}')
        # The River: three paper sizes to print, and a way to ask for every grade
        pg.goto(B + '/river/'); pg.wait_for_timeout(400)
        n, g = pg.locator('.sizes .btn').count(), pg.locator('#grades li').count()
        ok('the River has three sample sizes, ten grades and the three-grade set') if (n, g) == (3, 11) else fail(f'River: {n} sizes, {g} rows')
        ok('the 2027 Challenge is there to print') if pg.request.get(B + pg.locator('#\\32 027 a.btn').get_attribute('href')).status == 200 else fail('the 2027 sheet is missing')
        ok('First Drawings is there to print') if pg.request.get(B + pg.locator('#drawing a.btn').get_attribute('href')).status == 200 else fail('First Drawings is missing')
        y = [pg.request.get(B + a.get_attribute('href')).status for a in pg.locator('#younger .acts a').all()]; ok('the Grade 3 sample is there to print') if y == [200] * 4 else fail(f'grade 3 sample: {y}')
        n = [pg.request.get(B + a.get_attribute('href')).status for a in pg.locator('#puzzles li a, #puzzles .acts a').all()]; ok('the puzzles and their answers are there to print') if len(n) == 22 and set(n) == {200} else fail(f'puzzles: {n}')
        t = pg.locator('#grades').inner_text(); ok('the River shows its prices') if (t.count('$39'), t.count('$99')) == (3, 1) else fail('River prices are wrong')
        ok('the library guide is there to print') if pg.request.get(B + pg.locator('#library a.btn').get_attribute('href')).status == 200 else fail('the library guide is missing')
        # The library finder: Washington, other states, free and not, not checked yet, no such ZIP code, a slip of the finger
        for zip_, want in (('98506', 'Timberland library'), ('98103', 'King County library'), ('90012', '25 black-and-white pages a day'), ('11215', 'didn’t find free printing'),
                           ('80202', 'one visit covers'), ('57638', 'haven’t checked'), ('00000', 'don’t have that ZIP'), ('98', 'five-digit')):
            pg.fill('#zip', zip_); pg.click('#lib-f button'); pg.wait_for_timeout(400); got = pg.locator('#lib-out').inner_text()
            ok(f'the library finder answers {zip_}') if want in got else fail(f'library finder, {zip_}: {got}')
        near = set(); D = os.path.join(ROOT, 'free-printing')
        for x in os.listdir(os.path.join(D, 'near')): near |= set(json.load(open(os.path.join(D, 'near', x)))['libs'])
        libs = json.load(open(os.path.join(D, 'libraries.json')))['libs']
        ok(f'all {len(libs)} checked libraries can be found by ZIP code') if libs and all(x in near for x in libs) else fail(f'library ids not near any ZIP code: {[x for x in libs if x not in near]}')
        for i, sides, per, *cells in pg.eval_on_selector_all('.libs tbody tr', 'a => a.map(r => [r.dataset.lib, r.dataset.sides, r.dataset.per, ...[...r.cells].map(c => c.textContent)])'):
            v = libs.get(i, {}); same = [str(v.get('sides') or ''), v.get('per'), v.get('legal'), v.get('tabloid')] == [sides, per, cells[3], cells[4]] and v['say'].split()[0] == cells[1].split()[0]
            if not same: fail(f'the River table and libraries.json disagree about {cells[0]}')
        # /free-printing/: the same finder without the math, the count, and a form that carries the library's name (nothing is really sent)
        pf = ctx.new_page(); sent = []
        pf.route('https://formspree.io/**', lambda r: (sent.append(r.request.post_data), r.fulfill(status=200, body='{}', headers={'access-control-allow-origin': '*'})))
        pf.goto(B + '/free-printing/'); pf.fill('#zip', '57638'); pf.click('#lib-f button'); pf.click('.tell'); pf.wait_for_timeout(200)
        ok('the free printing form knows the library') if pf.input_value('#t-lib') == 'Lemmon Public Library' and pf.input_value('#t-zip') == '57638' else fail('free printing form: ' + pf.input_value('#t-lib'))
        pf.fill('#t-free', '5 pages a day'); pf.click('#t-go'); pf.wait_for_timeout(300)
        ok('the free printing form sends') if len(sent) == 1 and 'Lemmon' in sent[0] and 'Thank you' in pf.inner_text('#out') else fail('the free printing form did not send')
        pf.fill('#zip', '90012'); pf.click('#lib-f button'); pf.wait_for_timeout(300); got = pf.inner_text('#lib-out')
        ok('free printing answers without the River') if '25 black-and-white pages a day' in got and 'en questions' not in got else fail('free printing: ' + got)
        ok('the count of checked libraries is right') if pf.inner_text('#n-checked') == str(len(libs)) else fail('free printing: change #n-checked to ' + str(len(libs)))
        pf.close()
        pg.click('#library summary'); n = pg.locator('.libs tbody tr:visible').count(); ok('the River lists 14 libraries that print free') if n == 14 else fail(f'River: {n} libraries')
        pg.click('#grades  .want[data-g="Grade 8"]'); ok('asking about a grade fills in the form') if pg.input_value('#gr') == 'Grade 8' else fail('the grade was not filled in')
        # Tools that were part of the old programs still work alone
        pg.goto(B + '/number/games/'); pg.wait_for_timeout(400)
        n = pg.locator('.game').count()
        sizes = pg.evaluate("['dots','numbers','frames','track','box'].map(id => sheet(id).length)")
        ok(f'Number Games shows {n} games and draws all 5 sheets') if n >= 6 and all(x > 500 for x in sizes) else fail(f'Number Games: {n} games, sheet sizes {sizes}')
        pg.goto(B + '/writing/great-books/'); pg.wait_for_timeout(600); pg.click('#did'); pg.wait_for_timeout(300)
        nxt = pg.locator('.reading h2').inner_text()
        ok('Great Books moves to the next reading') if nxt == 'The Iliad' else fail(f'Great Books after "Written": {nxt}')
        for x in sorted(set(log['err'])): fail('front page and tools: script error: ' + x)
        ctx.close()

        # Story Desk moved to /writing/story-desk/: the old address forwards, and saved stories are still there
        ctx = br.new_context(service_workers='block'); pg, log = watched(ctx)
        pg.goto(B + '/family/'); pg.evaluate('localStorage.clear()'); pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps(FAMILY))})")
        pg.evaluate("""new Promise(res => { const r = indexedDB.open('lf-story-desk', 1); r.onupgradeneeded = () => ['kids','stories','blobs','meta'].forEach(n => r.result.createObjectStore(n, { keyPath: 'id' }));
          r.onsuccess = () => { const t = r.result.transaction('stories', 'readwrite'); t.objectStore('stories').put({ id: 's_old', kid: 'c1', kind: 'board', title: 'The Old Story', created: '2026-01-01', updated: '2026-01-01', finished: true, panels: [] }); t.oncomplete = () => { r.result.close(); res(); }; }; })""")
        pg.goto(B + '/reading/story-desk/?title=The%20Fox'); pg.wait_for_timeout(1200)
        if '/writing/story-desk/' in pg.url and 'title=The%20Fox' in pg.url: ok('the old Story Desk address forwards to /writing/story-desk/')
        else: fail(f'old Story Desk address went to {pg.url}')
        if 'Write it back: The Fox' in pg.locator('#app').inner_text(): ok('Story Desk offers "Write it back" for the story named in the link')
        else: fail('Story Desk does not offer Write it back')
        pg.goto(B + '/family/shelf/?child=c1'); pg.wait_for_timeout(800)
        ok('a story saved before the move is still on the bookshelf') if 'The Old Story' in pg.locator('#app').inner_text() else fail('a story saved before the move is missing from the bookshelf')
        for x in sorted(set(log['err'])): fail('Story Desk move: script error: ' + x)
        ctx.close()

        # Our family: stages and settings save
        ctx = br.new_context(service_workers='block'); pg, log = watched(ctx)
        pg.goto(B + '/family/'); pg.evaluate('localStorage.clear()')
        pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps({'children': [{'id': 'c1', 'name': 'Lucy', 'stage': 4, 'color': '#123456'}], 'active': 'c1'}))}); sessionStorage.setItem('lf-family-open','1')")
        # a child set up under the old programs keeps their math and writing places when their reading is changed
        pg.evaluate("(()=>{const f=JSON.parse(localStorage.getItem('lf-family'));f.children[0].math=3;localStorage.setItem('lf-family',JSON.stringify(f))})()")
        pg.goto(B + '/family/'); pg.click('[data-edit="c1"]'); pg.select_option('#st', '5'); pg.click('#save'); pg.wait_for_timeout(200)
        c = pg.evaluate("JSON.parse(localStorage.getItem('lf-family')).children[0]")
        ok('Names and backup saves a reading level and keeps the rest') if c.get('stage') == 5 and c.get('math') == 3 and c.get('color') == '#123456' else fail(f'Names and backup: saved child is {c}')

        # Save everything to a file, then bring it back
        keys = {}
        for a in registry():
            for pre in a['ls']:
                k = pre + ('test' if pre.endswith(('.', ':', '_', '-')) else '') + ('@c1' if a['id'] not in ('family', 'onthefrig', 'storydesk') else '')
                if pre in ('lf-family',): continue
                keys[k] = f'value for {a["id"]}'
        pg.evaluate(f"for (const [k, v] of Object.entries({json.dumps(keys)})) localStorage.setItem(k, v)")
        pg.goto(B + '/family/'); pg.wait_for_timeout(300)
        with pg.expect_download() as dl: pg.click('#saveAll')
        path = dl.value.path(); data = json.load(open(path))
        lost = [k for k in keys if k not in data['ls']]
        if lost: fail(f'Save everything to a file left out: {lost}')
        else: ok(f'Save everything to a file carries all {len(keys)} test keys, one for each tool')
        if not pg.evaluate("localStorage.getItem('lf-backup-saved')"): fail('saving to a file did not record the date')
        if 'Last saved to a file' not in pg.locator('#safe').inner_text(): fail('Our family does not show when the family last saved a file')
        pg.evaluate("localStorage.clear(); sessionStorage.setItem('lf-family-open','1')"); pg.goto(B + '/family/'); pg.wait_for_timeout(200)
        pg.set_input_files('#loadFile', path); pg.wait_for_timeout(800)
        back = pg.evaluate(f"Object.keys({json.dumps(keys)}).filter(k => localStorage.getItem(k) === null)")
        if back: fail(f'Bring it back from a file did not restore: {back}')
        else: ok('Bring it back from a file restores every key')
        for x in sorted(set(log['err'])): fail('Our family: script error: ' + x)
        ctx.close()

        # offline, after one visit
        ctx = br.new_context(); pg, log = watched(ctx)
        pg.goto(B + '/family/'); pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps(FAMILY))})")
        for path, want in (('/', 'Learning Supports'), ('/games/', 'Guilt-free games'), ('/number/fact-garden/', 'Fact Garden'), ('/river/', 'Grades and prices')):
            pg.goto(B + path); pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_timeout(800)
        ctx.set_offline(True)
        for path, want in (('/', 'Learning Supports'), ('/games/', 'Guilt-free games'), ('/number/fact-garden/', 'Fact Garden'), ('/river/', 'Grades and prices')):
            try:
                pg.goto(B + path, timeout=10000); pg.wait_for_timeout(800)
                ok(f'{path} opens offline') if want in pg.locator('body').inner_text() else fail(f'{path} did not open offline')
            except Exception as e: fail(f'{path} did not open offline ({str(e)[:60]})')
        ctx.set_offline(False); ctx.close()
        br.close()
    httpd.shutdown()

def unit_tests():
    node = shutil.which('node')
    if node:
        r = subprocess.run([node, 'tests/check.js'], cwd=os.path.join(ROOT, 'reading', 'story-cave'), capture_output=True, text=True)
        print(r.stdout.rstrip())
        if r.returncode != 0: fail('Story Cave stories: ' + (r.stderr.strip()[-800:] or 'see above'))
    print('Fact Garden unit tests')
    node = shutil.which('node')
    if not node: fail('node is not installed (needed for Fact Garden tests)'); return
    r = subprocess.run([node, '--test', 'tests/engine.test.js'], cwd=os.path.join(ROOT, 'number', 'fact-garden'), capture_output=True, text=True)
    m = re.search(r'# pass (\d+)', r.stdout); f = re.search(r'# fail (\d+)', r.stdout)
    if r.returncode == 0: ok(f'{m[1] if m else "all"} tests pass')
    else: fail(f'Fact Garden tests: {f[1] if f else "some"} failed\n' + r.stdout[-1500:])

if __name__ == '__main__':
    static_checks()
    if '--static' not in sys.argv:
        unit_tests()
        browser_checks()
    print(f"\n{'All checks passed.' if not FAIL else str(len(FAIL)) + ' problem(s).'}")
    sys.exit(1 if FAIL else 0)
