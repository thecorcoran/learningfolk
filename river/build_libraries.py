#!/usr/bin/env python3
"""Makes river/libraries.json, which tells the River page which Washington libraries are near a ZIP code.

    pip install zipcodes
    python river/build_libraries.py PLS_FY23_AE_pud23i.csv pls_fy23_outlet_pud23i.csv

The two CSV files are the federal Public Libraries Survey (public domain), from
https://www.imls.gov/research-evaluation/surveys/public-libraries-survey-pls
What each library prints free is NOT here: it is checked by hand and lives in the table in river/index.html
(each row's data-lib is the library's id in this file).
"""
import csv, json, math, os, re, sys
import zipcodes

ae_file, outlet_file = sys.argv[1:3]
wa = lambda f: [r for r in csv.DictReader(open(f, encoding='latin-1')) if r['STABR'] == 'WA']
NAMES = {'WA0059': 'King County', 'WA0069': 'Timberland', 'WA0064': 'Seattle', 'WA0065': 'Sno-Isle', 'WA0063': 'Pierce County',
         'WA0058': 'Fort Vancouver', 'WA0066': 'Spokane County', 'WA0060': 'Kitsap Regional', 'WA0068': 'Tacoma',
         'WA0067': 'Spokane (city)', 'WA0053': 'North Olympic', 'WA0051': 'Everett', 'WA0062': 'NCW Libraries', 'WA0061': 'Mid-Columbia Libraries'}
def title(s):
    s = re.sub(r'\s*#\d+', '', re.sub(r'\s*\(.*?\)', '', s)).title()
    return s
libs = {}
for r in wa(ae_file):
    p = re.sub(r'\D', '', r['PHONE'])
    libs[r['FSCSKEY']] = [NAMES.get(r['FSCSKEY']) or title(r['LIBNAME']), f'{p[:3]}-{p[3:6]}-{p[6:]}' if len(p) == 10 else '']
branches = [(r['FSCSKEY'], float(r['LATITUDE']), float(r['LONGITUD']), r['CNTY'], r['ZIP'])
            for r in wa(outlet_file) if r['C_OUT_TY'] in ('CE', 'BR') and float(r['LATITUDE'])]

def miles(a, b, c, d):
    a, b, c, d = map(math.radians, (a, b, c, d))
    return 7918 * math.asin(math.sqrt(math.sin((c - a) / 2) ** 2 + math.cos(a) * math.cos(c) * math.sin((d - b) / 2) ** 2))

zips = {}
for z in zipcodes.list_all():
    if z['state'] != 'WA' or not float(z['lat'] or 0): continue
    lat, lon, county = float(z['lat']), float(z['long']), z['county'].replace(' County', '').upper()
    near = {}
    for k, la, lo, c, bz in branches:
        # A library in another county counts only when it has a branch in this very ZIP code: as the crow flies,
        # the nearest branch is often across the water.
        rank = 0 if bz == z['zip_code'] else 1 if c == county else 2
        d = miles(lat, lon, la, lo)
        if k not in near or (rank, d) < near[k]: near[k] = (rank, d)
    home = [(d, k) for k, (rank, d) in near.items() if rank < 2] or [(d, k) for k, (rank, d) in near.items()]
    home.sort()
    limit = max(8, home[0][0] * 1.5)
    zips[z['zip_code']] = [k for d, k in home if d <= limit][:3]

used = {k for v in zips.values() for k in v}
out = {'libs': {k: v for k, v in sorted(libs.items()) if k in used}, 'zips': dict(sorted(zips.items()))}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'libraries.json')
json.dump(out, open(path, 'w'), separators=(',', ':'))
print(len(out['zips']), 'ZIP codes,', len(out['libs']), 'libraries,', os.path.getsize(path), 'bytes')
