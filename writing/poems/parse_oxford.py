#!/usr/bin/env python3
# Helper for select_poems.py: see the notes there.
import re, json, sys
O='/tmp/anth/The-Oxford-Book-of-English-Verse-1250-1900_66619/66619-0.txt'
L=open(O,encoding='utf-8').read().split('\n')
start=next(i for i,l in enumerate(L) if re.match(r'^_1\._ ',l))
end=next(i for i,l in enumerate(L) if '*** END' in l)
poems=[]; author=None; cur=None
for l in L[start-40:end]:
    if re.match(r"^[A-Z][A-Z .'’,-]{5,}$", l.strip()) and not l.startswith(' '):
        author=l.strip(); 
        if cur: poems.append(cur); cur=None
        continue
    m=re.match(r'^_(\d+)\._ _?(.*?)_?\s*$', l)
    if m:
        if cur: poems.append(cur)
        cur={'n':int(m[1]),'title':m[2].strip('_ ').strip(),'author':author,'lines':[]}; continue
    if cur is not None: cur['lines'].append(l)
if cur: poems.append(cur)
for p in poems:
    ls=p['lines']
    while ls and not ls[-1].strip(): ls.pop()
    while ls and not ls[0].strip(): ls.pop(0)
    # strip common 4-space indent
    p['lines']=[x[4:] if x.startswith('    ') else x for x in ls]
json.dump(poems, open('/home/claude/poemwork/oxford.json','w'), ensure_ascii=False)
print(len(poems))
