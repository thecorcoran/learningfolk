# Builds games.json for Sound Games: word banks with their sounds (from the CMU Pronouncing Dictionary)
# and ready-made item pools for each oral game, by stage. Requires: pip install cmudict
import json, re, itertools, random
import cmudict
CMU = cmudict.dict()
WORDS = """cat hat bat mat rat sat fat pat map cap nap tap lap bag rag wag tag van fan man can pan ran jam ham ram yam
bed red fed led wed ten hen pen men net wet pet jet vet get leg beg egg web yes
pig wig big dig fig jig pin bin tin win fin sit hit bit kit pit lip dip hip zip six fix mix
dog log hog fog jog frog pot hot dot cot not top mop hop pop box fox sock rock lock clock
sun bun run fun nut cut hut bug rug hug mug jug cup pup tub cub bus duck truck
ship shop fish dish wish shell sheep shoe
chip chop chin cheese chair chick lunch
thin think bath math moth path teeth three
ring sing king wing song long bang hang
sink pink wink tank bank honk
cake lake bake rake game name gate plate snake grape
bike kite like hike time five nine line ride hide
bone cone home nose rose rope hole stone
cube mule cute tune flute
bee tree feet seed sheep green sleep meat seat read team leaf beach
rain tail mail nail train snail paint day play hay say tray
boat coat goat road soap toast snow bow grow slow
night light high right bright
car star farm park barn jar dark shark
fork corn horn storm
bird girl shirt turn burn fern
moon spoon food zoo room boot pool
book look cook foot wood
cow how town brown out loud cloud house mouse
coin boy toy oil
saw paw draw yawn
sky fly my cry dry
swim slip slap sled snap snip spin spot stop step stick drum drip grin trip crab clap flag flap glad plum plan
nest best rest vest jump hump lamp camp hand sand band pond tent mint milk desk mask
eat it at in up an ant ox arm egg ice ear
rainbow sunshine cupcake popcorn bathtub backpack football doghouse mailbox snowman sailboat goldfish starfish raincoat bedtime
rabbit kitten basket robot pilot tiger zebra lemon wagon dragon pencil candle apple turtle puppy happy
butterfly elephant banana tomato dinosaur alligator umbrella""".split()
WORDS = list(dict.fromkeys(WORDS))
KID = {'AA':'o','AE':'a','AH':'u','AO':'aw','AW':'ow','AY':'ī','EH':'e','ER':'er','EY':'ā','IH':'i','IY':'ē','OW':'ō','OY':'oy','UH':'oo','UW':'ōō',
 'B':'b','CH':'ch','D':'d','DH':'th','F':'f','G':'g','HH':'h','JH':'j','K':'k','L':'l','M':'m','N':'n','NG':'ng','P':'p','R':'r','S':'s','SH':'sh','T':'t','TH':'th','V':'v','W':'w','Y':'y','Z':'z','ZH':'zh'}
VOW = {'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
def phones(w):
    ps = CMU.get(w)
    if not ps: return None
    p = [re.sub(r'\d', '', x) for x in ps[0]]
    # merge vowel + R into one sound where children hear one (car, fork, bird)
    out = []
    for x in p:
        if x == 'R' and out and out[-1] in ('AA', 'AO'): out[-1] = out[-1] + 'R'; continue
        out.append(x)
    return out
KID.update({'AAR': 'ar', 'AOR': 'or'}); VOW |= {'AAR', 'AOR'}
bank = {}
for w in WORDS:
    p = phones(w)
    if not p: print('no pron', w); continue
    bank[w] = {'p': p, 'syl': sum(1 for x in CMU[w][0] if re.search(r'\d', x))}
one = {w: v for w, v in bank.items() if v['syl'] == 1}
def rime(p):
    i = max(k for k, x in enumerate(p) if x in VOW) if any(x in VOW for x in p) else 0
    i = min(k for k, x in enumerate(p) if x in VOW)
    return tuple(p[i:])
def say(p, w=''):
    return [('o' if x == 'AO' and not re.search('aw|au|al', w) else KID[x]) for x in p]
# rhyme families
fam = {}
norm = lambda w: tuple('AA' if (x == 'AO' and not re.search('aw|au|al', w)) else x for x in rime(one[w]['p']))
for w, v in one.items(): fam.setdefault(norm(w), []).append(w)
rhymes = [sorted(ws) for r, ws in fam.items() if len(ws) >= 2]
nonrhyme = [(a, b) for a, b in itertools.combinations(sorted(one), 2) if norm(a) != norm(b) and one[a]['p'][0] == one[b]['p'][0]]
# onset-rime splits (first consonant(s) before the vowel)
def onset(p):
    i = min(k for k, x in enumerate(p) if x in VOW); return p[:i], p[i:]
onsetrime = [w for w, v in one.items() if onset(v['p'])[0] and len(v['p']) <= 4]
# substitution pairs: same length, one sound different
subs = []
ow = sorted(one)
for a, b in itertools.combinations(ow, 2):
    pa, pb = one[a]['p'], one[b]['p']
    if len(pa) == len(pb):
        d = [i for i in range(len(pa)) if pa[i] != pb[i]]
        if len(d) == 1 and {pa[d[0]], pb[d[0]]} != {'AO', 'AA'}: subs.append((a, b, d[0]))
# deletions: drop first sound -> a bank word or a real common word; drop 2nd sound of a starting blend
common = set(CMU)
dele = []
for w, v in one.items():
    p = v['p']
    if len(p) >= 3:
        rest = p[1:]
        hits = [x for x in one if one[x]['p'] == rest]
        if hits: dele.append((w, 0, hits[0]))
    if len(p) >= 4 and p[0] not in VOW and p[1] not in VOW:
        rest = [p[0]] + p[2:]
        hits = [x for x in one if one[x]['p'] == rest]
        if hits: dele.append((w, 1, hits[0]))
compounds = []
for w, v in bank.items():
    if v['syl'] == 2:
        for i in range(2, len(w) - 1):
            a, b = w[:i], w[i:]
            if a in CMU and b in CMU and len(a) > 1 and len(b) > 2 and phones(a) + phones(b) == v['p']: compounds.append((w, a, b)); break
multi = [w for w, v in bank.items() if v['syl'] >= 2]
out = {'kid': KID, 'words': {w: {'s': say(v['p'], w), 'syl': v['syl']} for w, v in bank.items()},
       'rhymes': rhymes, 'nonrhyme': nonrhyme[:400], 'onsetrime': onsetrime,
       'subs': [[a, b, i] for a, b, i in subs], 'dele': [[w, i, r] for w, i, r in dele], 'compounds': compounds, 'multi': multi}
json.dump(out, open('games.json', 'w'), ensure_ascii=False)
print(len(bank), 'words;', len(rhymes), 'rhyme families;', len(onsetrime), 'onset-rime;', len(subs), 'subs;', len(dele), 'deletions;', len(compounds), 'compounds;', len(multi), 'multi')
print('dele sample', dele[:12]); print('compounds', compounds)
print([ (w, say(one[w]['p'], w)) for w in ['car','fork','bird','moon','book','cube','ship','the' if 'the' in one else 'cat']])
