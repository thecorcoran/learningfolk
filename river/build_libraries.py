#!/usr/bin/env python3
"""Makes river/near/00.json to 99.json: which public libraries are near each US ZIP code, one file for each
first two digits (so a family's browser asks for two digits, never the whole ZIP code).

    pip install zipcodes
    python river/build_libraries.py PLS_FY23_AE_pud23i.csv pls_fy23_outlet_pud23i.csv

The two CSV files are the federal Public Libraries Survey (public domain), from
https://www.imls.gov/research-evaluation/surveys/public-libraries-survey-pls
What each library prints free is NOT here. It is checked by hand: Washington in the table in river/index.html
(each row's data-lib is the library's id in these files), everywhere else in river/free-printing.json.
"""
import csv, json, math, os, re, shutil, sys
from collections import defaultdict
import zipcodes

ae_file, outlet_file = sys.argv[1:3]
rows = lambda f: csv.DictReader(open(f, encoding='latin-1'))
NAMES = {'WA0059': 'King County', 'WA0069': 'Timberland', 'WA0064': 'Seattle', 'WA0065': 'Sno-Isle', 'WA0063': 'Pierce County',
         'WA0058': 'Fort Vancouver', 'WA0066': 'Spokane County', 'WA0060': 'Kitsap Regional', 'WA0068': 'Tacoma',
         'WA0067': 'Spokane (city)', 'WA0053': 'North Olympic', 'WA0051': 'Everett', 'WA0062': 'NCW Libraries',
         'NY0778': 'New York Public Library', 'NY0562': 'Queens Public Library', 'CA0062': 'LA County Library', 'DC0001': 'DC Public Library',
         'MO0030': 'St. Louis Public Library', 'CO0001': 'Anythink Libraries', 'AZ0028': 'Maricopa County Library District',
         'MD0003': 'Enoch Pratt Free Library (Baltimore)'}
def title(s):
    s = re.sub(r'\s*\(.*?\)|\s*#\d+', '', s.replace('`', "'")).strip()
    s = re.sub(r"[A-Za-z][A-Za-z']*", lambda m: m[0].capitalize(), s.lower())
    s = re.sub(r'\bMc([a-z])', lambda m: 'Mc' + m[1].upper(), s)
    s = re.sub(r'(?<=\s)(Of|And|The|For|At|In)\b', lambda m: m[0].lower(), s)
    return re.sub(r'\bSyste$', 'System', s)
def county(c):
    c = re.sub(r'\b(COUNTY|PARISH|BOROUGH|CENSUS AREA|MUNICIPALITY OF|MUNICIPIO|CITY AND|CITY|PLANNING REGION)\b', '', c.upper())
    return re.sub(r'[^A-Z]', '', c.replace('SAINT', 'ST'))
libs = {}
for r in rows(ae_file):
    if 'LAW LIBRARY' in r['LIBNAME']: continue
    p = re.sub(r'\D', '', r['PHONE'])
    libs[r['FSCSKEY']] = [NAMES.get(r['FSCSKEY']) or title(r['LIBNAME']), f'{p[:3]}-{p[3:6]}-{p[6:]}' if len(p) == 10 else '']
branches = defaultdict(list)
for r in rows(outlet_file):
    if r['C_OUT_TY'] in ('CE', 'BR') and r['FSCSKEY'] in libs and abs(float(r['LATITUDE'] or 0)) > 1:
        branches[r['STABR']].append((r['FSCSKEY'], float(r['LATITUDE']), float(r['LONGITUD']), county(r['CNTY']), r['ZIP']))

def miles(a, b, c, d):
    a, b, c, d = map(math.radians, (a, b, c, d))
    return 7918 * math.asin(min(1, math.sqrt(math.sin((c - a) / 2) ** 2 + math.cos(a) * math.cos(c) * math.sin((d - b) / 2) ** 2)))

files = defaultdict(lambda: {'libs': {}, 'zips': {}})
for z in zipcodes.list_all():
    if z['state'] not in branches or not float(z['lat'] or 0): continue
    lat, lon, home_county, near = float(z['lat']), float(z['long']), county(z['county']), {}
    for k, la, lo, c, bz in branches[z['state']]:
        # A library in another county counts only when it has a branch in this very ZIP code: as the crow flies,
        # the nearest branch is often across the water. With none in the county, the nearest in the state will do.
        rank = 0 if bz == z['zip_code'] else 1 if c == home_county else 2
        d = miles(lat, lon, la, lo)
        if k not in near or (rank, d) < near[k]: near[k] = (rank, d)
    home = [(d, k) for k, (rank, d) in near.items() if rank < 2] or [(d, k) for k, (rank, d) in near.items()]
    home.sort()
    limit = max(8, home[0][0] * 1.5)
    ids = [k for d, k in home if d <= limit][:3]
    f = files[z['zip_code'][:2]]; f['zips'][z['zip_code']] = ids
    for k in ids: f['libs'][k] = libs[k]

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'near')
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for two, f in files.items():
    json.dump({'libs': dict(sorted(f['libs'].items())), 'zips': dict(sorted(f['zips'].items()))}, open(os.path.join(out, two + '.json'), 'w'), separators=(',', ':'))
sizes = [os.path.getsize(os.path.join(out, x)) for x in os.listdir(out)]
print(sum(len(f['zips']) for f in files.values()), 'ZIP codes,', len(set().union(*(f['libs'] for f in files.values()))), 'libraries,', len(sizes), 'files, largest', max(sizes), 'bytes, all', sum(sizes))
