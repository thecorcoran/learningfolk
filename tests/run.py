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

        # Today, for sample families and settings
        ctx = br.new_context(service_workers='block'); ctx.add_init_script(MONDAY); pg, log = watched(ctx)
        def setup(settings=None, fam=FAMILY):
            f = dict(fam); f = json.loads(json.dumps(f))
            if settings: f['settings'] = settings
            pg.goto(B + '/family/'); pg.evaluate('localStorage.clear()'); pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps(f))})")
        def today():
            pg.goto(B + '/today/'); pg.wait_for_timeout(600)
            return [t.replace('\n', ' ') for t in pg.locator('.item .what b').all_inner_texts()], pg.locator('#app').inner_text()
        def expect(name, got, want_titles, want_text=None):
            titles, text = got
            short = [re.sub(r'^(READING|MATH|WRITING)', '', t).split(':')[0].strip() for t in titles]
            if short != want_titles: fail(f'Today, {name}: got {short}, expected {want_titles}')
            elif want_text and want_text not in text: fail(f'Today, {name}: missing "{want_text}"')
            else: ok(f'Today, {name}')
        NOV = ['November book', 'Poem of the month']  # Writing Folk on a Monday in November, stages 1-5
        setup(); expect('reading 4 + writing 4 + math 5, Monday', today(), ['Sound Studio', 'Fact Garden', "This week's little book", 'November book', 'Number talk', 'Read to Me', 'Poem of the month'], 'About 42 minutes')
        setup({'programs': {'reading': 'path', 'number': 'path'}, 'leaveOut': {'reading': ['ss'], 'number': []}}); expect('Sound Studio left out', today(), ['Fact Garden', "This week's little book", 'November book', 'Number talk', 'Read to Me', 'Poem of the month'], 'About 37 minutes')
        setup({'programs': {'reading': 'path', 'number': 'tools', 'writing': 'off'}, 'include': {'number': ['n-fg']}}); expect('math: just Fact Garden, writing off', today(), ['Sound Studio', 'Fact Garden', "This week's little book", 'Read to Me'])
        setup({'programs': {'reading': 'off', 'number': 'path', 'writing': 'tools'}, 'include': {'writing': ['w-poem']}}); expect('reading not used; writing: just the poem', today(), ['Fact Garden', 'Number talk', 'Poem of the month'])
        setup({'programs': {'reading': 'off', 'number': 'off', 'writing': 'off'}}); expect('every program off', today(), [], 'every program turned off')
        setup(fam={'children': [{'id': 'c1', 'name': 'Old', 'stage': 2, 'color': '#2F7D5B'}], 'active': 'c1'}); expect('a family saved before math and writing', today(), ['Sound Studio', "This week's little book", 'November book', 'Read to Me', 'Sound Games', 'Poem of the month'])
        # Number Table: today's lesson moves on, Today follows it, and each child keeps their own place
        tom = {'version': 2, 'children': [{'id': 't1', 'name': 'Tom', 'stage': 1, 'color': '#9C3D2F', 'reading': False, 'math': 1},
                                           {'id': 't2', 'name': 'Ann', 'stage': 1, 'color': '#2F7D5B', 'reading': False, 'math': 2}], 'active': 't1'}
        setup(fam=tom); expect('math stage 1, Monday', today(), ['Number Table'] + NOV, 'One for each')
        pg.goto(B + '/number/table/'); pg.wait_for_timeout(600)
        h = pg.locator('.lesson h2').inner_text()
        if h != 'One for each': fail(f'Number Table: first lesson shows "{h}"')
        pg.click('#did'); pg.wait_for_timeout(300)
        h2 = pg.locator('.lesson h2').inner_text()
        saved = pg.evaluate("JSON.parse(localStorage.getItem('learningfolk.numbertable.v1@t1') || '{}')")
        if h2 == 'One touch, one number' and saved.get('at', {}).get('1') == 1: ok('Number Table moves to the next lesson and saves it for this child')
        else: fail(f'Number Table after "We did it": shows "{h2}", saved {saved}')
        expect('Today follows Number Table', today(), ['Number Table'] + NOV, 'One touch, one number')
        pg.evaluate("LFFamily.setActive('t2')"); pg.goto(B + '/number/table/'); pg.wait_for_timeout(500)
        h3 = pg.locator('.lesson h2').inner_text()
        ok('a second child starts Number Table at their own stage') if h3 == 'Five in two hands' else fail(f'second child sees "{h3}"')
        pg.goto(B + '/today/'); pg.wait_for_timeout(500)
        tues = pg.evaluate("(()=>{const k=LFFamily.active(); return LFNumber.plan(k, 2, {lesson:null}).map(i=>i.key)})()")
        ok('Number Games on Tuesdays for stages 1–2') if tues == ['n-table', 'n-games'] else fail(f'Tuesday math for stage 2: {tues}')
        s1 = pg.evaluate("[1,2,3,4,5,6].map(d => LFNumber.plan({math:1}, d, {lesson:null}).map(i=>i.key).join('+'))")
        want = ['n-table', 'n-games', 'n-table', 'n-games', 'n-table', 'n-games']
        ok('stage 1: lessons Mon, Wed, Fri and games between') if s1 == want else fail(f'stage 1 week: {s1}')
        pg.goto(B + '/number/games/'); pg.wait_for_timeout(400)
        n = pg.locator('.game').count()
        sizes = pg.evaluate("['dots','numbers','frames','track','box'].map(id => sheet(id).length)")
        ok(f'Number Games shows {n} games and draws all 5 sheets') if n == 6 and all(x > 500 for x in sizes) else fail(f'Number Games: {n} games, sheet sizes {sizes}')
        for x in sorted(set(log['err'])): fail('Today: script error: ' + x)
        ctx.close()

        # Writing Folk on ordinary October days: writing grows from the reading; Readers have their own writing stage
        ctx = br.new_context(service_workers='block'); pg, log = watched(ctx)
        def day_at(when, fam):
            pg.add_init_script(AT(when)); pg.goto(B + '/family/'); pg.evaluate('localStorage.clear()'); pg.evaluate(f"localStorage.setItem('lf-family', {json.dumps(json.dumps(fam))})")
            pg.goto(B + '/today/'); pg.wait_for_timeout(700)
            return [t.replace('\n', ' ') for t in pg.locator('.item .what b').all_inner_texts()]
        three = {'version': 3, 'children': [{'id': 'w1', 'name': 'Sam', 'stage': 3, 'color': '#2F7D5B'}], 'active': 'w1'}
        wed = day_at('2026-10-14T09:00:00', three)
        wb = [t for t in wed if t.startswith('WRITING') and 'Write it back' in t]
        ok('Wednesday at stage 3: Write it back, from last night\'s read-aloud') if wb and not any('Story Desk' in t and t.startswith('READING') for t in wed) else fail(f'Wednesday, stage 3: {wed}')
        tue = day_at('2026-10-13T09:00:00', three)
        ok('Tuesday at stage 3: Dictation from this week\'s little book') if any(t.startswith('WRITINGDictation:') for t in tue) else fail(f'Tuesday, stage 3: {tue}')
        sat = day_at('2026-10-17T09:00:00', three)
        ok('Saturday: Friday night\'s fable written back') if any(t.startswith('WRITINGWrite it back') for t in sat) else fail(f'Saturday, stage 3: {sat}')
        thu3 = day_at('2026-10-15T09:00:00', three)
        ok('Thursday at stage 3: the first Writing Table lesson') if 'WRITINGWriting Table: Two sentences' in thu3 else fail(f'Thursday, stage 3: {thu3}')
        pg.goto(B + '/writing/table/'); pg.wait_for_timeout(600)
        h = pg.locator('.lesson h2').inner_text()
        pg.click('#did'); pg.wait_for_timeout(300)
        h2 = pg.locator('.lesson h2').inner_text()
        saved = pg.evaluate("JSON.parse(localStorage.getItem('learningfolk.writingtable.v1@w1') || '{}')")
        if h == 'Two sentences' and h2 == 'Make it bigger' and saved.get('at', {}).get('3') == 1: ok('Writing Table moves to the next lesson and saves it for this child')
        else: fail(f'Writing Table: showed "{h}", then "{h2}", saved {saved}')
        pg.goto(B + '/today/'); pg.wait_for_timeout(600)
        nxt = [t.replace('\n', ' ') for t in pg.locator('.item .what b').all_inner_texts()]
        ok('Today follows Writing Table') if 'WRITINGWriting Table: Make it bigger' in nxt else fail(f'Today after Writing Table: {nxt}')
        six = {'version': 3, 'children': [{'id': 'w4', 'name': 'Kit', 'stage': 6, 'color': '#9C3D2F'}], 'active': 'w4'}
        mon6 = day_at('2026-10-12T09:00:00', six)
        ok('a new Reader starts writing stage 6 with Writing Table') if 'WRITINGWriting Table: Retell a fable in a paragraph' in mon6 else fail(f'Monday, writing stage 6: {mon6}')
        reader = {'version': 3, 'children': [{'id': 'w2', 'name': 'Ann', 'stage': 6, 'wstage': 8, 'color': '#9C3D2F'}], 'active': 'w2'}
        thu = day_at('2026-10-15T09:00:00', reader)
        txt = pg.locator('#app').inner_text()
        ok('a Reader at writing stage 8 has Writing Table') if 'WRITINGWriting Table: Compare two characters' in thu and 'Comparing and weighing' in txt else fail(f'Thursday, writing stage 8: {thu}')
        ten = {'version': 3, 'children': [{'id': 'w5', 'name': 'Max', 'stage': 6, 'wstage': 10, 'color': '#9C3D2F'}], 'active': 'w5'}
        thu10 = day_at('2026-10-15T09:00:00', ten)
        mon10 = day_at('2026-10-12T09:00:00', ten)
        if 'WRITINGWrite: Theogony & Prometheus Bound' in thu10 and 'WRITINGGreat Books: Theogony & Prometheus Bound' in mon10 and 'WRITINGWriting Table: A reading notebook' in mon10: ok('high school on the Great Books track: read all week, Writing Table on Monday, write on Thursday')
        else: fail(f'Great Books track: Monday {mon10}, Thursday {thu10}')
        pg.goto(B + '/writing/great-books/'); pg.wait_for_timeout(600); pg.click('#did'); pg.wait_for_timeout(300)
        nxt = pg.locator('.reading h2').inner_text()
        ok('Great Books moves to the next reading') if nxt == 'The Iliad' else fail(f'Great Books after "Written": {nxt}')
        own = {'version': 3, 'children': [{'id': 'w6', 'name': 'Lou', 'stage': 6, 'wstage': 11, 'track': 'own', 'color': '#9C3D2F'}], 'active': 'w6'}
        thu11 = day_at('2026-10-15T09:00:00', own)
        ok('high school on its own track: an essay exercise on Thursday') if any(t.startswith('WRITINGWriting:') for t in thu11) and not any('Great Books' in t for t in thu11) else fail(f'own track, Thursday: {thu11}')
        nowrite = {'version': 3, 'children': [{'id': 'w3', 'name': 'Bo', 'stage': 3, 'color': '#2F7D5B', 'writing': False}], 'active': 'w3'}
        wed2 = day_at('2026-10-14T09:00:00', nowrite)
        ok('a child not doing Writing Folk keeps Story Desk in their reading') if 'READINGStory Desk' in ' '.join(wed2) and not any(t.startswith('WRITING') for t in wed2) else fail(f'not writing: {wed2}')
        for x in sorted(set(log['err'])): fail('Writing days: script error: ' + x)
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
        pg.goto(B + '/family/'); pg.click('[data-edit="c1"]'); pg.select_option('#ms', '3'); pg.click('#save'); pg.wait_for_timeout(200)
        c = pg.evaluate("JSON.parse(localStorage.getItem('lf-family')).children[0]")
        if c.get('math') == 3 and c.get('stage') == 4 and c.get('color') == '#123456': ok('Our family saves a math stage and keeps the reading stage and colour')
        else: fail(f'Our family: saved child is {c}')
        pg.check('input[name=m-number][value=tools]'); pg.wait_for_timeout(200)
        st = pg.evaluate("JSON.parse(localStorage.getItem('lf-family')).settings")
        ok('Our family saves How we use Learning Folk') if st and st['programs']['number'] == 'tools' else fail(f'Our family settings: {st}')
        if pg.evaluate("JSON.parse(localStorage.getItem('lf-family')).version") != 3: fail('the family record has no version 3')
        pg.click('[data-edit="c1"]'); pg.select_option('#ws', '8'); pg.click('#save'); pg.wait_for_timeout(200)
        c = pg.evaluate("JSON.parse(localStorage.getItem('lf-family')).children[0]")
        ok('Our family saves a writing stage') if c.get('wstage') == 8 and c.get('writing') is True and c.get('math') == 3 else fail(f'Our family writing stage: saved child is {c}')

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
        for path, want in (('/today/', "Lucy's"), ('/number/fact-garden/', 'Fact Garden'), ('/number/', 'Number')):
            pg.goto(B + path + ('?about' if path == '/number/' else '')); pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_timeout(800)
        ctx.set_offline(True)
        for path, want in (('/today/', "Lucy's"), ('/number/fact-garden/', 'Fact Garden'), ('/number/?about', 'Number')):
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
