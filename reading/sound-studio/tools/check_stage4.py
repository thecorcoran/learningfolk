"""Check stage 4 lessons in teaching order and emit sound maps (units) for every word."""
import json, re, sys
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '../wordcastle/apps/spelling/scripts/fry-stage'); sys.argv=['x']
import classify as C
import os
S4=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'stage4.json')))
HEART={'a','the','is','to','was','of','you','i','said','has','his','as'}
LONG={'EY','IY','AY','OW','UW'}
def unit_kind(units, i):
    g,ph,irr=units[i]['g'],units[i]['p'],units[i]['irregular']
    if irr: return 'IRREG'
    has_silent_e = any(u['g']=='e' and u['p']=='' for u in units[i+1:])
    if g in ('a','i','o','u','e') and ph in ('EY','AY','OW','UW','Y UW','IY'):
        if has_silent_e: return {'a':'a_e','i':'i_e','o':'o_e','u':'u_e','e':'e_e'}[g]
        return 'open'
    if g=='e' and ph=='': return 'silent'
    if g=='y' and ph=='AY': return 'y_i'
    m={'ee':'ee','ea':'ea' if ph=='IY' else 'ea_short','ai':'ai','ay':'ay','oa':'oa','igh':'igh','ar':'ar','or':'or','ore':'or','oor':'or',
       'er':'er','ir':'er','ur':'er','oi':'oi','oy':'oi','aw':'aw','au':'aw','ou':'ow_ou' if ph=='AW' else 'X','ow':'ow_o' if ph=='OW' else 'ow_ou',
       'oo':'oo_u' if ph=='UW' else 'oo_b'}
    if g in m: return m[g]
    if g=='s' and ph=='Z': return 'ok'
    if g in ('c','g') and ph in ('S','JH'): return 'soft'
    if g=='ie' and ph=='AY': return 'ie'
    if g in ('ew','ue') and ph in ('UW','Y UW'): return 'ew'
    if g in ('tch','dge','ph','kn','wr','mb','ear','eer','air','are','our','ue','ew','ie','ey','ei','tion','le'): return 'X:'+g
    return 'ok'  # stage 2-3 graphemes
def check(word, learned):
    w=word.lower()
    if w in HEART: return True,'heart',[]
    r=C.classify(w)
    if r['heart'] or r.get('note'): return False,'heart word',[]
    if r['stage']==5: return False,'stage 5',[]
    u=r['units']; bad=[]
    for i in range(len(u)):
        k=unit_kind(u,i)
        if k in ('ok','silent'): continue
        if k not in learned: bad.append(k)
    return (not bad), ','.join(bad), u
def main():
    learned=set(); problems=0; units={}
    for p in S4:
        learned.add(p['id'])
        items=[(w,'w') for w in p['words']+p['spell']]+[(x,'p') for pg in p['pages'] for x in re.findall(r"[A-Za-z']+",pg['t'])]
        for w,src in items:
            ok,why,u=check(w,learned)
            if not ok: problems+=1; print(p['id'],src,w,why)
            elif u: units[w.lower()]=[[x['g'],x['p']] for x in u]
    print('problems',problems)
    json.dump(units,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'units4.json'),'w'))
if __name__=='__main__':
    main()
