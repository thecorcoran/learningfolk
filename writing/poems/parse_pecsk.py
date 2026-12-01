#!/usr/bin/env python3
# Helper for select_poems.py: see the notes there.
import re, json, sys
P='/tmp/anth/Poems-Every-Child-Should-KnowThe-What-Every-Child-Should-Know-Library_16436/16436-8.txt'
L=open(P,encoding='latin-1').read().replace('\r','').split('\n')
start=next(i for i,l in enumerate(L) if l.strip()=='PART I.' and i>1000)
end=next(i for i,l in enumerate(L) if re.search(r'END OF (THE|THIS) PROJECT GUTENBERG|End of (the|this) Project Gutenberg', l))
head=re.compile(r"^ [A-Z][A-Z ,'.!?;:-]{3,}$")
poems=[]; cur=None
for l in L[start:end]:
    if head.match(l) and not l.strip().startswith('PART'):
        if cur: poems.append(cur)
        cur={'title':l.strip().rstrip('.').rstrip(','),'lines':[],'author':''}; continue
    if cur is None: continue
    m=re.match(r'^ {12,}([A-Z][A-Z .\'-]+)\.?\s*$', l)
    if m and cur['lines']: cur['author']=m[1].strip().rstrip('.'); continue
    if l.startswith('   ') or (l.strip()=='' and cur['lines']): cur['lines'].append(l)
if cur: poems.append(cur)
out={}
for p in poems:
    ls=p['lines']
    while ls and not ls[-1].strip(): ls.pop()
    # drop an epigraph (a quotation set far in, before two blank lines) that belongs to the editor's note
    if ls and len(ls[0])-len(ls[0].lstrip())>=10:
        k=0
        while k<len(ls) and ls[k].strip(): k+=1
        ls=ls[k:]
        while ls and not ls[0].strip(): ls.pop(0)
    # join lines the printer wrapped (a deep indent starting in lower case)
    j=[]
    for x in ls:
        if j and j[-1].strip() and len(x)-len(x.lstrip())>=12 and x.strip()[:1].islower(): j[-1]=j[-1].rstrip()+' '+x.strip()
        else: j.append(x)
    ls=j
    # trailing author line in capitals
    while ls and not ls[-1].strip(): ls.pop()
    while ls and re.match(r"^\s*[A-Z][A-Z .'-]+\.?\s*$", ls[-1]): ls.pop()
    while ls and not ls[-1].strip(): ls.pop()
    p['lines']=[x[min(4, len(x)-len(x.lstrip())):] if x.strip() else '' for x in ls]
    out.setdefault(p['title'], p)
json.dump(out, open('/home/claude/poemwork/pecsk.json','w'), ensure_ascii=False)
for t,p in out.items(): print(len(p['lines']), t, '|', p['author'])
