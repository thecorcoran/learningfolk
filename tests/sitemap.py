#!/usr/bin/env python3
"""Rebuild sitemap.xml. Run it after adding, moving or removing a page: python3 tests/sitemap.py"""
import glob, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://learningfolk.com/'
# working pages that hold one family's own things, or are only parts of a tool
SKIP = {'family/shelf/index.html', 'little-books/tracker.html', 'writing/handwriting/template.html'}
PDFS = ['River_First_Drawings', 'River_A_Hundred_Puzzles', 'River_2027_Challenge', 'River_Charter', 'River_Print_at_the_Library']
def day(f):
    return subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f], capture_output=True, text=True).stdout.strip()
rows = []
for f in sorted(glob.glob('**/*.html', recursive=True)):
    s = open(f, encoding='utf-8').read()
    if f in SKIP or f.startswith('tests/') or 'noindex' in s or 'http-equiv="refresh"' in s: continue
    url = SITE + re.sub(r'\.html$', '', re.sub(r'(^|/)index\.html$', r'\1', f))  # the site serves pages without .html
    rows.append((url, day(f)))
    if 'rel="canonical"' not in s and '</head>' in s:
        open(f, 'w', encoding='utf-8').write(s.replace('</head>', f'<link rel="canonical" href="{url}">\n</head>', 1))
rows += [(f'{SITE}river/files/{p}.pdf', day(f'river/files/{p}.pdf')) for p in PDFS if os.path.exists(f'river/files/{p}.pdf')]
rows.sort(key=lambda r: (r[0] != SITE, '/river/' not in r[0], r[0]))
with open('sitemap.xml', 'w') as o:
    o.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for u, d in rows: o.write(f'  <url><loc>{u}</loc>' + (f'<lastmod>{d}</lastmod>' if d else '') + '</url>\n')
    o.write('</urlset>\n')
print(len(rows), 'addresses')
