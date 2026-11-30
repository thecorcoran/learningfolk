# Checks that every pattern word and page uses only letters, patterns and blends taught before it.
# Needs the classifier from Word Castle (apps/spelling/scripts/fry-stage/classify.py) and: pip install cmudict
import json, re, sys
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '../wordcastle/apps/spelling/scripts/fry-stage'); sys.argv=['x']
import classify as C
P=json.load(open(__file__.rsplit('/',1)[0] + '/patterns.json'))
HEART={'a','the','is','to','was','of','you','i'}
DIG=['qu','sh','ch','th','wh','ck','ng','nk','ff','ll','ss','zz']
CONS=set('bcdfghjklmnpqrstvwxyz')
def toks(w):
    out=[];i=0
    while i<len(w):
        for d in DIG:
            if w.startswith(d,i): out.append(d); i+=len(d); break
        else: out.append(w[i]); i+=1
    return out
def ok(word, learned, blends):
    w=word.lower()
    if w in HEART: return True, ''
    r=C.classify(w)
    if r['heart'] or (r['stage'] or 9)>3: return False, f'stage {r["stage"]} heart={r["heart"]}'
    t=toks(w)
    for x in t:
        if len(x)==2 and x in ('sh','ch','th','wh','ck','ng','nk') and x not in learned: return False, f'pattern {x} not yet'
    # consonant clusters from separate tokens
    isc=[ (x not in 'aeiouy') for x in t]
    for i in range(len(t)-1):
        if isc[i] and isc[i+1]:
            a,b=t[i],t[i+1]
            if (a,b)==('n','k'): continue
            pos='start' if all(isc[:i+1]) else 'end'
            kind = 'endblend' if pos=='end' else ('lblend' if b=='l' else 'rblend' if b=='r' else 'sblend' if a=='s' else '?')
            if kind not in blends: return False, f'{pos} blend {a}{b} not yet'
    return True,''
learned=set(); blends=set(); bad=0
for p in P:
    if p['kind']=='digraph': learned.add(p['id'])
    else: blends.add(p['id'])
    texts=[(w,'word') for w in p['words']+p['spell']]+[(x,'page') for pg in p['pages'] for x in re.findall(r"[A-Za-z']+",pg['t'])]
    for w,src in texts:
        good,why=ok(w,learned,blends)
        if not good: bad+=1; print(p['id'],src,w,why)
print('problems:',bad)
