"""Check stage 5 lessons in order: each word may use stage 2-4 patterns (all taught by now) plus only the
stage 5 features taught so far. Features: s (plural/verb -s), ing, ed, compound, syll (two syllables split
cleanly), y (-y ending), le, er (-er/-est), prefix (un-/re-)."""
import json, re, sys
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '/home/claude/fry_stage'); sys.argv=['x']
import classify as C
import cmudict
CMU=cmudict.dict()
S5=json.load(open(__file__.rsplit('/',1)[0] + '/stage5.json'))
HEART={'a','the','is','to','was','of','you','i','said','are','do','they','what','two','one'}
def syl(w):
    ps=CMU.get(w)
    return min(sum(1 for p in pr if p[-1].isdigit()) for pr in ps) if ps else 9
def features(w):
    f=set(); base=w
    for pre in ('un','re'):
        if w.startswith(pre) and w[2:] in CMU and len(w)>4: f.add('prefix'); base=w[2:]; break
    if base.endswith('ing') and len(base)>5: f.add('ing'); base=base[:-3]
    elif base.endswith('ed') and len(base)>4 and syl(base)>=1: f.add('ed'); base=base[:-2] if base[:-2] in CMU else base[:-1]
    elif base.endswith('est') and base[:-3].rstrip(base[-4]) and len(base)>5: f.add('er'); base=base[:-3]
    elif base.endswith('er') and len(base)>4 and (base[:-2] in CMU or base[:-3] in CMU): f.add('er'); base=base[:-2]
    elif base.endswith('es') and base[:-2] in CMU: f.add('s'); base=base[:-2]
    elif base.endswith('s') and not base.endswith('ss') and base[:-1] in CMU and len(base)>2: f.add('s'); base=base[:-1]
    if base.endswith('le') and syl(base)>=2: f.add('le')
    elif base.endswith('y') and syl(base)>=2: f.add('y')
    # compound: split into two CMU words of 3+ letters
    if syl(base)>=2 and not ({'le','y'}&f):
        for i in range(3,len(base)-2):
            if base[:i] in CMU and base[i:] in CMU and syl(base[:i])==1 and syl(base[i:])==1: f.add('compound'); break
        else:
            if 'ing' not in f and 'er' not in f and 'ed' not in f: f.add('syll')
    return f
BAD_KINDS=('SOFT','X','IRREG')
sys.path.insert(0, __file__.rsplit('/',1)[0])
from check_stage4 import unit_kind  # reuse stage 4 unit classifier
learned=set(); problems=0
for p in S5:
    learned.add(p['feature'])
    plain=[x.split(':')[0].replace('|','') for x in p['words']]
    items=[(w,'w') for w in plain+p['spell']]+[(x,'p') for pg in p['pages'] for x in re.findall(r"[A-Za-z']+",pg['t'])]
    for w,src in items:
        w=w.lower()
        if w in HEART: continue
        r=C.classify(w)
        if r['heart'] or r.get('note'): print(p['id'],src,w,'heart/irregular'); problems+=1; continue
        u=r['units']; kinds=[unit_kind(u,i) for i in range(len(u))]
        bad=[k for k in kinds if k.startswith(BAD_KINDS) and not (k=='X:le' and 'le' in learned)]
        f=features(w) if (r['stage']==5 or w.endswith('s')) else set()
        need=f-learned
        if bad or need: problems+=1; print(p['id'],src,w,'kinds',bad,'needs',need)
print('problems',problems)
