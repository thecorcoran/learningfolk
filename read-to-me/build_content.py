# Builds content.json from public-domain texts (Project Gutenberg editions mirrored by GITenberg). Kept for reference.
import json,re
G=json.load(open('grimm.json')); J=json.load(open('jacobs.json')); P=json.load(open('poems.json'))
C=G['crane']; H=G['hunt']
def clean(s):
    s=s.replace('---','—').replace('--','—')
    for a,b in [('to-day','today'),('To-day','Today'),('to-night','tonight'),('To-night','Tonight'),('to-morrow','tomorrow'),('waggon','wagon'),('The he came back','Then he came back'),('hardly had she make one cut','hardly had she made one cut'),("'t was","'twas"),(' ?','?'),(' ;',';'),(' :',':'),(' !','!'),("poppy 's","poppy's")]:
        s=s.replace(a,b)
    return s
def tale_paras(lst):
    out=[]
    for p in lst:
        if p.startswith('[Illus') or p.startswith('____') or p.startswith("Transcriber"): 
            if p.startswith('____') or p.startswith('Transcriber'): break
            continue
        p=clean(p)
        if len(p.split())>400:
            sents=re.split(r'(?<=[.!?]) (?=[A-Z"])',p); cur=[]
            for x in sents:
                cur.append(x)
                if sum(len(y.split()) for y in cur)>=180 and not x.endswith(','): out.append(' '.join(cur)); cur=[]
            if cur: out.append(' '.join(cur))
        else: out.append(p)
    return out
def split3(paras):
    words=[len(p.split()) for p in paras]; tot=sum(words)
    if tot<700: return [paras]
    n=3 if tot>1200 else 2
    cuts=[];acc=0;target=[tot*k/n for k in range(1,n)]
    for i,w in enumerate(words):
        acc+=w
        if target and acc>=target[0]:
            j=i+1
            while j<len(paras)-1 and paras[j].startswith('"'): j+=1
            cuts.append(j); target.pop(0)
    parts=[];prev=0
    for c in cuts: parts.append(paras[prev:c]); prev=c
    parts.append(paras[prev:]); return [p for p in parts if p]
def fable(title,src_title=None):
    ps=[clean(p) for p in J[src_title or title]]
    moral=ps[-1].strip('"')
    return {'text':ps[:-1],'moral':moral}
def poem(t):
    return [clean(l) for l in P[t].split('\n')]
ROS={
'Who Has Seen the Wind?':"Who has seen the wind?\n  Neither I nor you:\nBut when the leaves hang trembling\n  The wind is passing thro'.\n\nWho has seen the wind?\n  Neither you nor I:\nBut when the trees bow down their heads\n  The wind is passing by.",
'What Is Pink?':"What is pink? a rose is pink\nBy the fountain's brink.\nWhat is red? a poppy's red\nIn its barley bed.\nWhat is blue? the sky is blue\nWhere the clouds float thro'.\nWhat is white? a swan is white\nSailing in the light.\nWhat is yellow? pears are yellow,\nRich and ripe and mellow.\nWhat is green? the grass is green,\nWith small flowers between.\nWhat is violet? clouds are violet\nIn the summer twilight.\nWhat is orange? why, an orange,\nJust an orange!",
'The Caterpillar':"Brown and furry\nCaterpillar in a hurry,\nTake your walk\nTo the shady leaf, or stalk,\nOr what not,\nWhich may be the chosen spot.\nNo toad spy you,\nHovering bird of prey pass by you;\nSpin and die,\nTo live again a butterfly."}
JAC="Joseph Jacobs, The Fables of Aesop (1894)"; CR="Lucy Crane, Household Stories (1882)"; HU="Margaret Hunt, Grimm's Household Tales (1884)"
RLS="Robert Louis Stevenson, A Child's Garden of Verses (1885)"; MG="The Real Mother Goose (1916)"; CGR="Christina Rossetti, Sing-Song (1872)"; EL="Edward Lear, Nonsense Songs (1871)"
pieces={}
def add(id,**k): pieces[id]=k
# ---- fables
F=[('lion_mouse','The Lion and the Mouse',None,1,'How did the little mouse help the big lion?','Who was stronger in the end? Let your child say the lesson before you read it.'),
('hare_tortoise','The Hare and the Tortoise',None,1,'Why did the slow tortoise win?','Act it out: one of you hops fast and naps, the other plods.'),
('dog_shadow','The Dog and His Reflection','The Dog and the Shadow',1,'What did the dog see in the water?','Jacobs says "shadow"; we would say reflection. Look in a puddle or a mirror together.'),
('crow_pitcher','The Crow and the Pitcher',None,1,'How did the crow get the water?','Try it with a glass of water and pebbles.'),
('wind_sun','The North Wind and the Sun','The Wind and the Sun',1,'Why did the man take off his cloak?','Talk about a time being kind worked better than being bossy.'),
('ant_grasshopper','The Ant and the Grasshopper',None,2,'What did the ant do in summer? What did the grasshopper do?','A good one for fall, when the garden is put away for winter.'),
('fox_grapes','The Fox and the Grapes',None,2,'Were the grapes really sour?','"Sour grapes" is still a saying. Listen for it.'),
('town_country_mouse','The Town Mouse and the Country Mouse',None,2,'Which house would you rather live in, and why?','Old words: "fare" means food; "mastiffs" are big dogs.'),
('shepherd_boy',"The Shepherd's Boy",None,2,'Why did no one come the last time?','Often called "The Boy Who Cried Wolf."'),
('fox_crow','The Fox and the Crow',None,2,'How did the fox trick the crow?','"Flatterers" are people who say nice things to get something.')]
for id,t,src,st,q,n in F:
    f=fable(t,src)
    if id=='ant_grasshopper': f['text']=[x.replace('Grasshopper; we have','Grasshopper; "we have') for x in f['text']]
    if id=='fox_crow':
        whole=clean(J['The Fox and the Crow'][0]); f['text']=[whole.split(' "Do not trust')[0].replace('for the future','for the future:')]; f['moral']='Do not trust flatterers.'
    if id=='town_country_mouse': f['text']=[x.replace('said the Country Mouse, "What!','said the Country Mouse. "What!') for x in f['text']]
    add(id,kind='fable',title=t,stage=st,source=JAC,parts=[f['text']],moral=f['moral'],question=q,note=n)
# ---- tales
T=[('sweet_porridge','Sweet Porridge',H['Sweet Porridge'],HU,1,'gentle','What words make the pot stop? Why did the whole town fill up?','Say "Cook, little pot, cook!" and "Stop, little pot!" together.'),
('straw_coal_bean','The Straw, the Coal, and the Bean',H['The Straw, the Coal, and the Bean'],HU,1,'gentle','Why do beans have a black seam?','A "why" story. Look at a dry bean, then make up your own why story.'),
('elves_shoemaker','The Elves and the Shoemaker',C['THE ELVES'][1:11],CR,1,'gentle','How did the shoemaker and his wife thank the elves?','Talk about a way to thank someone who has helped your family.'),
('wolf_seven_kids','The Wolf and the Seven Little Kids',H['The Wolf and the Seven Little Kids'],HU,2,'some peril','How did the youngest kid help save the others?','The wolf swallows the kids, and the mother cuts him open and sews in stones. Most children cheer. Read it first if yours is sensitive. "Kids" here are baby goats.'),
('bremen_musicians','The Bremen Town Musicians',C['THE BREMEN TOWN MUSICIANS'],CR,2,'gentle','How did the four animals scare the robbers away?','Make the four animal sounds together, all at once.'),
('golden_goose','The Golden Goose',C['THE GOLDEN GOOSE'],CR,2,'gentle','Why did the little grey man help the youngest son?','"Simpleton" means a plain, simple fellow. In fairy tales the kind youngest one wins.'),
('star_money','The Star-Money',H['The Star-Money'],HU,2,'gentle','What did the girl give away, and what did she get?','A story about giving. "Pious" means she loved God.')]
for id,t,ps,src,st,mark,q,n in T:
    paras=tale_paras(ps)
    add(id,kind='tale',title=t,stage=st,source=src,mark=mark,parts=split3(paras),question=q,note=n)
# ---- poems
PO=[('hey_diddle','Hey, Diddle, Diddle',MG,1,'Which is the silliest thing in the rhyme?','Clap the beat as you say it.'),
('jack_jill','Jack and Jill',MG,1,'What happened to Jack?','Old words: "crown" is the top of the head; "caper" means to skip about.'),
('hickory','Hickory, Dickory, Dock',MG,1,'What made the mouse run down?','Try "The clock struck two." What could rhyme with two?'),
('bo_peep','Little Bo-Peep',MG,1,'Where did Bo-Peep find the tails?','Old words: "fleeting" means running off; "espied" means saw.'),
('rain','Rain',RLS,1,'Where does the rain fall?','Say it at the window on the next rainy day.'),
('bed_in_summer','Bed in Summer',RLS,1,'Why does the child go to bed while it is still light?','Up north, summer nights stay light late. Notice it in June.'),
('what_is_pink','What Is Pink?',CGR,1,'What is your favorite color, and what is that color like?','Make up a new line together: "What is brown? ..."'),
('who_has_seen_wind','Who Has Seen the Wind?',CGR,2,'How do we know the wind is there if we cannot see it?','Watch the trees on a windy day and say it outside.'),
('my_shadow','My Shadow',RLS,2,'When is your shadow tall, and when is it small?','Go out in the morning and at noon and look at your shadows.'),
('the_swing','The Swing',RLS,2,'What can the child see from up high?','Say it on a real swing, one line per push.'),
('the_cow','The Cow',RLS,2,'What does the cow give the child?','"Lowing" is the soft sound a cow makes.'),
('caterpillar','The Caterpillar',CGR,2,'What will the caterpillar become?','Look under leaves for a caterpillar. "Spin and die" means it makes a cocoon.'),
('owl_pussycat','The Owl and the Pussy-Cat',EL,2,'What did they use to buy the ring?','"Runcible spoon" is a made-up word. Ask what one looks like.')]
for id,t,src,st,q,n in PO:
    lines=ROS[t].split('\n') if t in ROS else poem({'hey_diddle':'Hey, Diddle, Diddle','jack_jill':'Jack And Jill','hickory':'Hickory, Dickory, Dock','bo_peep':'Little Bo-Peep','rain':'Rain','bed_in_summer':'Bed In Summer','my_shadow':'My Shadow','the_swing':'The Swing','the_cow':'The Cow','owl_pussycat':'The Owl and the Pussy-Cat'}[id])
    add(id,kind='poem',title=t,stage=st,source=src,lines=[l.rstrip() for l in lines],question=q,note=n)

# ================= stages 3-5
J=json.load(open('jacobs.json'))
F3=[('belling_cat','Belling the Cat',None,3,'Who will put the bell on the cat?','A plan is easy to make. Ask who in the story was brave.'),
('golden_eggs','The Goose with the Golden Eggs','The Goose With the Golden Eggs',3,'Why did the man end up with no gold at all?','Talk about waiting, and wanting everything at once.'),
('milkmaid','The Milkmaid and Her Pail',None,3,'What was the milkmaid dreaming about when the pail fell?','"Don\'t count your chickens before they are hatched" comes from this fable.'),
('wolf_sheep',"The Wolf in Sheep's Clothing",None,3,'How did the wolf trick the sheep?','People still say "a wolf in sheep\'s clothing." Ask what it means.'),
('fox_goat','The Fox and the Goat',None,3,'Why should the goat have looked before he leaped?','"Look before you leap" is the lesson. Ask for a time to look first.'),
('frog_ox','The Frog and the Ox',None,4,'Why did the frog keep puffing himself up?','"Self-conceit" means thinking you are bigger than you are.'),
('lions_share',"The Lion's Share",None,4,'Was the lion fair to the others?','"The lion\'s share" means the biggest part. Listen for it.'),
('fox_stork','The Fox and the Stork',None,4,'Why couldn\'t the stork eat the soup?','Serve a snack in a tall glass and a flat plate, and talk about it.'),
('bundle_sticks','The Bundle of Sticks',None,4,'Why couldn\'t the sons break the bundle?','Try it with a handful of twigs. Talk about your family pulling together.'),
('two_crabs','The Two Crabs',None,4,'Why couldn\'t the little crab walk straight?','Children learn by watching what grown-ups do, not just by being told.'),
('hare_friends','The Hare with Many Friends','The Hare With Many Friends',5,'Why did none of the hare\'s friends help her?','Ask what makes someone a true friend.'),
('tree_reed','The Tree and the Reed',None,5,'Why did the reed survive the storm when the tree didn\'t?','Bending is not the same as breaking.'),
('two_fellows_bear','The Two Fellows and the Bear',None,5,'What did the bear "whisper" to the man on the ground?','A friend in danger shows who your friends really are.'),
('androcles','Androcles',None,5,'Why didn\'t the lion eat Androcles?','A story of kindness remembered. "Gratitude" means remembering kindness.'),
('man_boy_donkey','The Man, the Boy, and the Donkey',None,5,'Why did they end up losing the donkey?','You can\'t please everyone, so you may as well do what is right.')]
for id,t,src,st,q,n in F3:
    f=fable(t,src)
    if id=='lions_share':
        f['text']=[f['text'][0], '"Humph," grumbled the Fox as he walked away with his tail between his legs; but he spoke in a low growl:']
        f['moral']='You may share the labours of the great, but you will not share the spoil.'
    add(id,kind='fable',title=t,stage=st,source=JAC,parts=[f['text']],moral=f['moral'],question=q,note=n)
T3=[('frog_king','The Frog-King','The Frog-King, or Iron Henry',3,'gentle','Why did the princess have to keep her promise?','"Iron Henry," the faithful servant, comes at the very end. Ask why the iron bands broke.'),
('red_cap','Little Red-Cap','Little Red-Cap',3,'some peril','What did Red-Cap do differently the second time?','The wolf swallows Grandmother and Red-Cap, and the huntsman cuts them out. The second, shorter story at the end is part of the tale.'),
('hansel_grethel','Hansel and Grethel','Hansel and Grethel',3,'some peril','How did Hansel and Grethel find their way, and outwit the witch?','The parents leave the children in the forest, and Grethel pushes the witch into the oven. Read it yourself first if your child is sensitive.'),
('danced_shoes','The Shoes That Were Danced to Pieces','The Shoes That Were Danced to Pieces',3,'gentle','How did the soldier find out where the princesses went?','Also called "The Twelve Dancing Princesses." Count the princesses.'),
('rumpelstiltskin','Rumpelstiltskin','Rumpelstiltskin',4,'some peril','How did the queen find out the little man\'s name?','At the end he stamps so hard he tears himself in two. Most children find it funny.'),
('fisherman_wife','The Fisherman and His Wife','The Fisherman and His Wife',4,'gentle','What did the wife wish for each time, and where did she end up?','A story about never being satisfied. Notice the sea getting darker each time.'),
('valiant_tailor','The Valiant Little Tailor','The Valiant Little Tailor',4,'some peril','How did the little tailor beat the giants without fighting them?','"Seven at one blow" meant flies, but everyone thought he meant men. Ask whether he was really brave or just clever.'),
('snow_white_rose_red','Snow-White and Rose-Red','Snow-White and Rose-Red',4,'some peril','Why did the sisters keep helping the rude dwarf?','The bear kills the dwarf with one blow at the end.'),
('six_swans','The Six Swans','The Six Swans',4,'strong','Why did the sister stay silent for six years?','A story of faithfulness. At the end the wicked mother-in-law is burned. Read it first.'),
('briar_rose','Little Briar-Rose','Briar-Rose',5,'gentle','Why did the twelve wise women give gifts, and what did the thirteenth do?','This is "Sleeping Beauty." Princes who come too early die in the thorns.'),
('snow_white','Little Snow-White','Little Snow-white',5,'strong','How many times did the queen try to harm Snow-White?','The ending is harsh: the queen must dance in red-hot iron shoes. Read the last part first.'),
('cinderella','Cinderella','Cinderella',5,'strong','Who helped Cinderella, and why?','Grimm\'s version has a hazel tree and doves, not a fairy godmother. At the end the doves peck out the stepsisters\' eyes. Read it first.'),
('goose_girl','The Goose-Girl','The Goose-Girl',5,'strong','How did the truth come out in the end?','The false bride chooses her own punishment, a barrel studded with nails. Read it first.'),
('water_of_life','The Water of Life','The Water of Life',5,'some peril','Why did the dwarf help the youngest son and not his brothers?','The kind youngest again. Compare it with "The Golden Goose."'),
('jorinda_joringel','Jorinda and Joringel','Jorinda and Joringel',5,'some peril','What did Joringel use to break the witch\'s spell?','A short, dreamlike tale. The witch turns maidens into birds.')]
for id,t,src,st,mark,q,n in T3:
    paras=tale_paras(H[src])
    add(id,kind='tale',title=t,stage=st,source=HU,mark=mark,parts=split3(paras),question=q,note=n)
BL="William Blake, Songs of Innocence and of Experience (1794)"; DLM="Walter de la Mare, Peacock Pie (1913)"; EF="Eugene Field, Poems of Childhood (1904)"; TEN="Alfred, Lord Tennyson (1851)"; HWL="Henry Wadsworth Longfellow (1845)"
EAGLE="He clasps the crag with crooked hands;\nClose to the sun in lonely lands,\nRinged with the azure world, he stands.\n\nThe wrinkled sea beneath him crawls;\nHe watches from his mountain walls;\nAnd like a thunderbolt he falls."
P3=[('where_go_boats','Where Go the Boats?','WHERE GO THE BOATS?',RLS,3,'Where do the boats end up?','Float a leaf or a stick down a stream or gutter.'),
('windy_nights','Windy Nights','WINDY NIGHTS',RLS,3,'Who goes galloping by in the night?','Read it with a galloping rhythm. Tap it on your knees.'),
('foreign_lands','Foreign Lands','FOREIGN LANDS',RLS,3,'What could the child see from the cherry tree?','Climb something safe and say what you can see.'),
('wynken','Wynken, Blynken, and Nod','WYNKEN',EF,3,'Who are Wynken, Blynken, and Nod really?','The last verse gives the secret. A good bedtime poem.'),
('the_moon','The Moon','THE MOON',RLS,3,'Who loves to be out by the light of the moon?','"Quays" (said "keys") are places where boats tie up.'),
('time_to_rise','Time to Rise','TIME TO RISE',RLS,3,'What did the birdie say?','A short one. Say it to wake each other up.'),
('counterpane','The Land of Counterpane','THE LAND OF COUNTERPANE',RLS,4,'What did the child play with in bed?','A "counterpane" is a bedspread. Good for a sick day.'),
('looking_glass_river','Looking-Glass River','LOOKING-GLASS RIVER',RLS,4,'What spoils the reflection in the river?','Drop a pebble in a puddle and watch the rings.'),
('block_city','Block City','BLOCK CITY',RLS,4,'What did the child build with blocks?','Build a block city, then say the poem. A "kirk" is a church.'),
('the_wind','The Wind','THE WIND',RLS,4,'What did the wind do that the child could see?','Compare it with Rossetti\'s "Who Has Seen the Wind?" from stage 2.'),
('my_bed_boat','My Bed Is a Boat','MY BED IS A BOAT',RLS,4,'Where does the child sail at night?','Pretend the bed is a boat at bedtime.'),
('the_lamb','The Lamb','THE LAMB',BL,4,'Who made the little lamb?','A short prayer-poem. "Thee" means you; "mead" is a meadow.'),
('some_one','Some One','SOME ONE',DLM,4,'Who came knocking at the door?','Knock softly on the table each time "knocking" comes.'),
('the_eagle','The Eagle',None,TEN,5,'What does the eagle do at the very end?','Six lines. Say "like a thunderbolt he falls" with a swoop of the hand.'),
('the_tiger','The Tiger','THE TIGER',BL,5,'What questions does the poem ask the tiger?','Blake spelled it "Tyger." It pairs with "The Lamb" from stage 4: "Did He who made the lamb make thee?"'),
('arrow_song','The Arrow and the Song','ARROW',HWL,5,'Where did he find the arrow, and where did he find the song?','Talk about a kind word that came back to you.'),
('silver','Silver','SILVER',DLM,5,'How many silver things can you count?','Read it softly, by moonlight if you can. "Shoon" is an old word for shoes.'),
('escape_bedtime','Escape at Bedtime','ESCAPE AT BEDTIME',RLS,5,'What did the child see outside?','"The Dog, the Plough, and the Hunter" are star pictures. Find the Plough (the Big Dipper).'),
('land_of_nod','The Land of Nod','THE LAND OF NOD',RLS,5,'Where does the child go every night?','The Land of Nod is sleep. Ask what they dreamed.')]
FIX={'Does thou know':'Dost thou know','sure - sure - sure':'sure—sure—sure','sleeps the dog\n':'sleeps the dog;\n'}
for id,t,key,src,st,q,n in P3:
    txt=EAGLE if key is None else P[key]
    for a,b in FIX.items(): txt=txt.replace(a,b)
    add(id,kind='poem',title=t,stage=st,source=src,lines=[clean(l).rstrip() for l in txt.split('\n')],question=q,note=n)

stages=[{'n':1,'name':'Letters','ages':'about 4–5'},{'n':2,'name':'First words','ages':'about 5–6'},{'n':3,'name':'sh, ch, th and blends','ages':'about 6'},{'n':4,'name':'Vowel teams','ages':'about 6–7'},{'n':5,'name':'Long words','ages':'about 7–8'}]
order={1:{'fable':['lion_mouse','hare_tortoise','dog_shadow','crow_pitcher','wind_sun'],'tale':['sweet_porridge','elves_shoemaker','straw_coal_bean'],'poem':['hey_diddle','jack_jill','hickory','bo_peep','rain','bed_in_summer','what_is_pink']},
2:{'fable':['ant_grasshopper','fox_grapes','town_country_mouse','shepherd_boy','fox_crow'],'tale':['bremen_musicians','wolf_seven_kids','golden_goose','star_money'],'poem':['who_has_seen_wind','my_shadow','the_swing','the_cow','caterpillar','owl_pussycat']},
3:{'fable':['belling_cat','golden_eggs','milkmaid','wolf_sheep','fox_goat'],'tale':['frog_king','danced_shoes','red_cap','hansel_grethel'],'poem':['time_to_rise','where_go_boats','foreign_lands','the_moon','windy_nights','wynken']},
4:{'fable':['frog_ox','lions_share','fox_stork','bundle_sticks','two_crabs'],'tale':['fisherman_wife','rumpelstiltskin','valiant_tailor','snow_white_rose_red','six_swans'],'poem':['block_city','counterpane','my_bed_boat','the_wind','looking_glass_river','some_one','the_lamb']},
5:{'fable':['hare_friends','tree_reed','two_fellows_bear','androcles','man_boy_donkey'],'tale':['briar_rose','water_of_life','jorinda_joringel','cinderella','goose_girl','snow_white'],'poem':['the_eagle','arrow_song','silver','escape_bedtime','land_of_nod','the_tiger']}}
json.dump({'stages':stages,'order':order,'pieces':pieces},open('/home/claude/learningfolk/read-to-me/content.json','w'),ensure_ascii=False,indent=1)
for id,p in pieces.items():
    if p['kind']=='tale': print(id,[sum(len(x.split()) for x in pt) for pt in p['parts']])
print(len(pieces))
