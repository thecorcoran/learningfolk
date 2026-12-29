#!/usr/bin/env python3
"""Builds weeks.json for the Great Books track of Writing Folk (stages 10-13 = grades 9-12).

Reads the reading list from the Great Books program (github.com/thecorcoran/GreatBooks, js/data.js) and gives every
reading one writing task, in the forms the child practised in Writing Folk stages 8 and 9:
  both    - a question with two answers ("Is it X or Y?"): both sides, then which is stronger
  compare - "Compare..." / "Contrast...": alike, different, and a judgment
  define  - "What is...": define the idea in your own words, then use the definition
  explain - "How does... / Why...": the answer first, then reasons, each with a passage
The forms grow by grade: a page in grade 9; the strongest objection answered in grade 10; the disputed question in
grade 11; longer essays toward the senior thesis in grade 12. The other question is for talk at dinner first.

Run from the learningfolk folder, with the GreatBooks repository beside it (needs Node):
    python writing/great-books/build_weeks.py [path/to/GreatBooks/js/data.js]
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', '..', 'GreatBooks', 'js', 'data.js')
if not os.path.exists(SRC): sys.exit(f'Cannot find the Great Books data at {SRC}. Clone github.com/thecorcoran/GreatBooks beside this repository, or pass the path.')
js = open(SRC, encoding='utf-8').read().replace('const curriculumData', 'globalThis.curriculumData')
# hand the program to Node on its standard input (it is too long for the command line)
data = json.loads(subprocess.run(['node', '-'], input=js + '\nprocess.stdout.write(JSON.stringify(curriculumData))', capture_output=True, text=True, check=True).stdout)

def form(q):
    s = q.strip()
    if re.match(r'(Compare|Contrast)\b', s) or re.search(r'\b(contrast with|compared to|compare)\b', s, re.I): return 'compare'
    if re.match(r'(Is|Was|Does|Did|Can|Should|Are)\b', s) and re.search(r'\bor\b', s): return 'both'
    if re.match(r'What (is|are|does .* mean)\b', s): return 'define'
    return 'explain'

LENGTH = {'9': 'one page', '10': 'one to two pages', '11': 'two pages', '12': 'two to three pages'}
def span(week):
    """How many weeks a reading takes: "Week 6" -> 1, "Weeks 2-3" -> 2, "Weeks 3-7" -> 5, "Weeks 14 & 16" -> 2."""
    m = re.search(r'(\d+)\s*-\s*(\d+)', week)
    if m: return int(m.group(2)) - int(m.group(1)) + 1
    return max(1, len(re.findall(r'\d+', week)))

def task(grade, f):
    n = LENGTH[grade]
    cite = 'each with a short passage cited by book and line (or chapter and page)'
    if f == 'both':
        if grade == '11': return f'Write it as a disputed question, {n}: "It seems that…" (the side you will answer, with its best reasons), "On the contrary…", "I answer that…" (your answer and its reasons, {cite}), then a reply to each objection.'
        extra = ' Then answer the strongest objection to your side.' if grade in ('10', '12') else ''
        return f'In {n}: the best case for each side, {cite}; then say which is stronger and why.{extra}'
    if f == 'compare':
        return f'In {n}: how the two are alike, how they differ, and which is greater or truer, and why, {cite}.' + (' Answer the best case for the other.' if grade in ('10', '11', '12') else '')
    if f == 'define':
        return f'In {n}: define the idea in your own words first; then use your definition to answer the question, {cite}.' + (' Say where the author\'s meaning differs from ours today.' if grade in ('11', '12') else '')
    return f'In {n}: your answer in one sentence first; then two or three reasons, {cite}.' + (' End with the strongest objection and your reply.' if grade in ('10', '11', '12') else '')

def works(b):
    """Every work in the reading, each with its own translator, text and recording."""
    out = []
    for w in b.get('works') or []:
        a = w.get('audio') or {}
        out.append({'title': w['title'], 'translator': w.get('translator', ''), 'text': w.get('textUrl', ''),
                    'audio': a.get('url', ''), 'note': w.get('note', '')})
    return out

ORDER = {'both': 0, 'compare': 1, 'define': 2, 'explain': 3}
out = {'source': 'github.com/thecorcoran/GreatBooks', 'grades': {}}
for grade, g in data.items():
    books = []
    for b in g['books']:
        qs = b.get('socraticQuestions') or []
        if not qs: continue
        pick = sorted(range(len(qs)), key=lambda i: ORDER[form(qs[i])])[0]
        f = form(qs[pick])
        books.append({'id': b['id'], 'week': b['week'], 'weeks': span(b['week']), 'semester': b.get('semester', ''), 'author': b['author'], 'title': b['title'],
                      'translator': b.get('translator', ''), 'scope': b.get('scope', ''), 'focus': b.get('citationRef', ''),
                      'about': b.get('desc', ''), 'question': qs[pick], 'form': f, 'task': task(grade, f),
                      'talk': qs[1 - pick] if len(qs) > 1 else '', 'text': b.get('textUrl', ''),
                      'audio': (b.get('audio') or {}).get('archiveUrl', ''), 'works': works(b)})
    out['grades'][grade] = {'title': g['title'], 'books': books}
path = os.path.join(HERE, 'weeks.json')
json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)
print(f'Wrote {path}: ' + ', '.join(f'grade {k} {len(v["books"])} readings' for k, v in out['grades'].items()))
for k, v in out['grades'].items():
    c = {}; [c.__setitem__(b['form'], c.get(b['form'], 0) + 1) for b in v['books']]; print('  grade', k, c)
