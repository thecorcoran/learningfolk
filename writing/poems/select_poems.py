#!/usr/bin/env python3
"""How poems.json (the poems for writing stages 6-13) was made. Kept for the record and for changes.

Sources, both public domain and mirrored on GitHub by GITenberg:
  Poems Every Child Should Know, ed. Mary E. Burt (1904)      github.com/GITenberg/Poems-Every-Child-Should-KnowThe-What-Every-Child-Should-Know-Library_16436
  The Oxford Book of English Verse 1250-1900 (1900)            github.com/GITenberg/The-Oxford-Book-of-English-Verse-1250-1900_66619
Clone both into /tmp/anth, run parse_oxford.py and parse_pecsk.py (they write to /home/claude/poemwork), then this file.
Every poem was published before 1929. Each stage has twelve, one a month, January first, chosen to fit that stage's
form on the ladder (narrative and imitation at 6, description at 7, ballads and meter at 8, sonnets and blank verse
at 9) and, in high school, the Great Books year (Greek subjects at 10, Christian and Stoic verse at 11, Renaissance
at 12, nineteenth century at 13). Read the texts after any change: these parsers were written for these two books.
"""
import json, re
OX={p['n']:p for p in json.load(open('/home/claude/poemwork/oxford.json'))}
PE=json.load(open('/home/claude/poemwork/pecsk.json'))
OXS='The Oxford Book of English Verse, 1250–1900 (1900)'; PES='Poems Every Child Should Know, ed. Mary E. Burt (1904)'
def name(a):
    a=a.split(',')[0] if a and a.count(',')==1 and a.split(',')[1].strip() in ('LORD','LORD TENNYSON') else a
    small={'of','the','and'}
    return ' '.join(w.capitalize() if w.lower() not in small else w.lower() for w in a.replace('  ',' ').split()) if a else 'Anonymous'
def tcase(t):
    small={'a','an','and','the','of','to','in','on','at','by','for','from','with','o'}
    ws=t.lower().split(); return ' '.join(w if (i and w in small) else (w[0].upper()+w[1:]) for i,w in enumerate(ws)).replace(' o ',' O ')
def clean(lines):
    # glosses printed after an Oxford poem ("271. paddocks] frogs.") are kept apart as notes
    lines=[l for l in lines if not re.match(r'^\s*_?\d+\._?\s.*\]', l) and not re.match(r'^\s*\S+\]\s', l)]
    lines=[l for l in lines if not re.match(r'^\s*(Amiens sings:|June 22, 1897)\s*$', l.replace('_',''))]
    lines=[l for l in lines if not re.match(r'^\s{10,}[A-Z]{4,}\b', l)]
    out=[re.sub(r'_([^_]*)_', r'\1', l).rstrip() for l in lines]
    out=[re.sub(r'\s*\[\d+\]$', '', l) for l in out]
    while out and not out[0].strip(): out.pop(0)
    while out and not out[-1].strip(): out.pop()
    return out
def notes(n):
    g=[l.strip().replace('_', '') for l in OX[n]['lines'] if re.match(r'^\s*(_?\d+\._?\s)?\S.*\]\s', l)]
    return ' '.join(re.sub(r'\]\s*', ': ', re.sub(r'^\d+\.\s*', '', x)) for x in g)
def ox(n, title=None, author=None):
    p=OX[n]; d={'title': title or p['title'], 'author': author or name(p['author']), 'source': OXS, 'lines': clean(p['lines'])}
    if notes(n): d['notes']=notes(n)
    return d
def _unused(n, title=None, author=None):
    p=OX[n]; return {'title': title or p['title'], 'author': author or name(p['author']), 'source': OXS, 'lines': clean(p['lines'])}
def pe(t, title=None, author=None):
    p=PE[t]; return {'title': title or tcase(t), 'author': author or name(p['author']), 'source': PES, 'lines': clean(p['lines'])}
S={
 '6':[pe('THE FROST'),pe('SWEET AND LOW'),pe('THE RAINBOW'),pe('PIPPA','Pippa’s Song'),pe('THE VIOLET'),pe("A BOY'S SONG","A Boy’s Song"),pe('THE OWL'),pe('THE BUTTERFLY AND THE BEE'),pe('FATHER WILLIAM'),pe('HOW THE LEAVES CAME DOWN'),pe('HE PRAYETH BEST'),pe('A VISIT FROM ST. NICHOLAS','A Visit from St. Nicholas')],
 '7':[pe('ABOU BEN ADHEM'),pe('THE VILLAGE BLACKSMITH'),pe('THE SANDPIPER'),pe('I WANDERED LONELY AS A CLOUD'),pe('FAIRY SONG'),pe('THE NOBLE NATURE'),pe('OLD IRONSIDES'),pe('I REMEMBER, I REMEMBER'),pe('SOLITUDE'),pe('THE CHAMBERED NAUTILUS'),pe('O CAPTAIN! MY CAPTAIN!','O Captain! My Captain!'),ox(271)],
 '8':[pe('HOHENLINDEN'),pe('LOCHINVAR'),pe('THE DESTRUCTION OF SENNACHERIB'),pe('HOW THEY BROUGHT THE GOOD NEWS FROM GHENT TO AIX'),pe("LORD ULLIN'S DAUGHTER","Lord Ullin’s Daughter"),pe('THE BURIAL OF SIR JOHN MOORE AT CORUNNA','The Burial of Sir John Moore at Corunna','Charles Wolfe'),pe('THE CHARGE OF THE LIGHT BRIGADE'),pe('THE BATTLE OF BLENHEIM'),ox(368, author='Anonymous (ballad)'),pe('THE INCHCAPE ROCK'),pe('HOW SLEEP THE BRAVE'),pe('THE GLOVE AND THE LIONS')],
 '9':[pe('THE WORLD IS TOO MUCH WITH US'),pe('ON HIS BLINDNESS','On His Blindness','John Milton'),ox(636),pe("A FRAGMENT FROM MARK ANTONY'S SPEECH","From Mark Antony’s Speech", "William Shakespeare"),pe("POLONIUS' ADVICE","Polonius’ Advice","William Shakespeare"),pe('LUCY'),ox(520),pe('MERCY','The Quality of Mercy','William Shakespeare'),pe('CROSSING THE BAR'),ox(308),pe('LIFE, I KNOW NOT WHAT THOU ART', author='Anna Laetitia Barbauld'),pe('LEAD, KINDLY LIGHT')],
 '10':[ox(634),ox(841),ox(571),pe('MOLY'),pe('THE GOD OF MUSIC'),ox(625),ox(605),pe('A MUSICAL INSTRUMENT'),pe('THE SHEPHERD OF KING ADMETUS'),pe('OZYMANDIAS OF EGYPT','Ozymandias'),ox(752),ox(340)],
 '11':[ox(842),ox(281),ox(285),ox(282),ox(362),pe('A HAPPY LIFE'),ox(201),ox(286),ox(341),ox(202),ox(867),ox(109)],
 '12':[ox(136,'Blow, Blow, Thou Winter Wind'),ox(145,'Sonnet 18: Shall I compare thee to a Summer’s day?'),ox(84,'Easter (Amoretti 68)'),ox(166),ox(252),ox(135),ox(147,'Sonnet 30: When to the Sessions of sweet silent thought'),ox(94,'Sleep (Astrophel and Stella 39)'),ox(108),ox(152,'Sonnet 73: That time of year thou may’st in me behold'),ox(162,'Sonnet 116: Let me not to the marriage of true minds'),ox(20)],
 '13':[ox(839),ox(787),ox(729),ox(780),ox(528),ox(635),ox(783),ox(835),ox(627),ox(848),ox(763),ox(164,'Sonnet 146: Poor soul, the centre of my sinful earth')]
}
json.dump({'note':'Poems for writing stages 6-13, one a month (January first). All published before 1929; texts from public-domain editions on Project Gutenberg.','stages':S}, open('/home/claude/poemwork/poems.json','w'), ensure_ascii=False, indent=1)
for st,l in S.items():
    for i,p in enumerate(l): print(st,i,'|',p['title'],'|',p['author'],'|',len(p['lines']),'|',p['lines'][0][:40] if p['lines'] else 'EMPTY','...',p['lines'][-1][:40] if p['lines'] else '')
