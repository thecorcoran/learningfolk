# Builds checks.json: an end-of-stage check for each stage, with real words from Sound Studio's verified
# lessons and made-up words confirmed NOT to be in the CMU Pronouncing Dictionary. Requires: pip install cmudict
import json, cmudict
CMU = cmudict.dict()
checks = {
 1: {'title': 'Ready for first words?', 'what': 'Your child says the sound of each letter, then reads five little words.',
     'letters': list('msatbcifognpdhelrujkvwyzx') + ['qu'],
     'real': ['sat', 'map', 'tip', 'dog', 'bun'], 'made': [],
     'pass': 'At least 23 of the 26 sounds and 4 of the 5 words'},
 2: {'title': 'Ready for blends and digraphs?', 'what': 'Ten real words and ten made-up words, all with short vowels.',
     'real': ['cat', 'hen', 'pig', 'fox', 'bug', 'web', 'jam', 'kid', 'mop', 'yes'],
     'made': ['mip', 'tob', 'vun', 'jat', 'pem', 'lig', 'ruv', 'dop', 'wib', 'zat'],
     'pass': '9 of the 10 real words and 8 of the 10 made-up words'},
 3: {'title': 'Ready for silent e, vowel teams and bossy r?', 'what': 'Words with sh, ch, th, ck, wh, ng, nk and blends.',
     'real': ['ship', 'chop', 'thin', 'duck', 'when', 'king', 'pink', 'flag', 'crab', 'nest'],
     'made': ['shup', 'chim', 'theb', 'jeck', 'whap', 'thung', 'lonk', 'blop', 'frim', 'stad'],
     'pass': '9 of the 10 real words and 8 of the 10 made-up words'},
 4: {'title': 'Ready for syllables and word parts?', 'what': 'Silent e, vowel teams and bossy r.',
     'real': ['cake', 'bike', 'home', 'tree', 'rain', 'boat', 'night', 'star', 'fork', 'bird'],
     'made': ['fape', 'mide', 'jome', 'zeep', 'tain', 'loat', 'zight', 'darp', 'gorm', 'nurt'],
     'pass': '9 of the 10 real words and 8 of the 10 made-up words'},
 5: {'title': 'Ready for real books?', 'what': 'Two-syllable words and words with endings.',
     'real': ['rabbit', 'robot', 'sunset', 'jumped', 'running', 'faster', 'happy', 'turtle', 'unpack', 'dishes'],
     'made': ['bantip', 'mofet', 'zumble', 'plimmed', 'vopping', 'slemper', 'fimpy', 'drindle', 'unlob', 'bluxes'],
     'pass': '9 of the 10 real words and 8 of the 10 made-up words'}}
bad = []
for st, c in checks.items():
    for w in c['made']:
        if w in CMU: bad.append((st, w))
    for w in c['real']:
        if w not in CMU: bad.append((st, 'real?', w))
print('problems:', bad)
json.dump(checks, open('checks.json', 'w'), indent=1)
