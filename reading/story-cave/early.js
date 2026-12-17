/*
  Story Cave: first stories for Reading Folk stages 2–5.
  lv 0 = Stages 2–3 (short vowels, blends, a few sight words), lv 1 = Stage 4 (silent e, vowel teams),
  lv 2 = Stage 5 (two-syllable words). No clocks or dangers at these levels.
*/
window.SC_STORIES = (window.SC_STORIES || []).concat([

/* ===================== Stages 2–3 ===================== */

{ shelf: { lv: 0, em: '🦊', c: '#b8392a' }, story: {
 id: 'fox-in-box', title: 'The Fox in the Box', scene: 'farm',
 intro: 'Pip is in your pocket. A fox is stuck in a box! Can you help him?',
 start: 'dock',
 rooms: [
  { id: 'dock', name: 'The Dock', text: 'You are on a dock. A big box is on the dock. A fox is in the box. The lid has a lock.', hint: 'Tap the fox. He must get a key.', things: ['fox', 'box'], exits: [{ label: 'Go to the hut', to: 'hut' }, { label: 'Go to the pond', to: 'pond' }] },
  { id: 'hut', name: 'The Hut', text: 'You are in a hut. A cat sits on a mat. The cat has a key on a string. The cat is sad.', hint: 'Tap the cat. What does she want?', things: ['cat'], exits: [{ label: 'Go to the dock', to: 'dock' }] },
  { id: 'pond', name: 'The Pond', text: 'You are at a pond. A net is in the pond. It is wet. Is a fish in it?', hint: 'Tap the net.', things: ['net'], exits: [{ label: 'Go to the dock', to: 'dock' }] }
 ],
 things: {
  fox: { kind: 'friend', name: 'fox', emoji: '🦊', look: 'It is a red fox. He is in the box. He is sad.', talk: 'I hid in the box. Then the lid shut! Get the key. The cat has it.', wants: ['key'], done: 'Click! The lock pops. The lid lifts. The fox hops up and off the box! He is glad. He licks you on the chin. Pip grins.', win: true, after: 'The fox is on the dock. He is glad.' },
  box: { name: 'box', emoji: '📦', look: 'It is a big box. It has a lid and a lock. The fox is in it.' },
  cat: { kind: 'friend', name: 'cat', emoji: '🐈', look: 'It is a big cat. She has a key on a string.', talk: 'I want a snack. I want a fish. Get me a fish, and you can have the key.', wants: ['fish'], done: 'The cat gets the fish. Yum! She drops the key in your hand.', gives: ['key'], after: 'The cat naps on the mat.' },
  net: { name: 'net', emoji: '🕸️', look: 'It is a wet net. A fish is in it!', find: ['fish'] },
  fish: { name: 'fish', emoji: '🐟', take: true, look: 'It is a big fish. It is wet.' },
  key: { name: 'key', emoji: '🔑', take: true, look: 'It is a key on a string. It fits the lock.' }
 } } },

{ shelf: { lv: 0, em: '🐶', c: '#a0602e' }, story: {
 id: 'lost-pup', title: 'The Lost Pup', scene: 'farm',
 intro: 'Pip is in your pocket. Sam has lost his pup. Can you find it?',
 start: 'pen',
 rooms: [
  { id: 'pen', name: 'The Pen', text: 'You are in the pen. Sam is on the step. Sam is sad. His pup is lost.', hint: 'Tap Sam.', things: ['sam'], exits: [{ label: 'Run to the shed', to: 'shed' }, { label: 'Run to the shop', to: 'shop' }] },
  { id: 'shed', name: 'The Shed', text: 'You are in the shed. It is dim. A rug is on a box. The rug has a bump.', hint: 'Tap the rug. Is the pup in it?', things: ['rug'], exits: [{ label: 'Run to the pen', to: 'pen' }] },
  { id: 'shop', name: 'The Shop', text: 'You are at a shop. Ham and buns sit on a shelf. Mom is at the shop.', hint: 'Tap Mom.', things: ['mom'], exits: [{ label: 'Run to the pen', to: 'pen' }] }
 ],
 things: {
  sam: { kind: 'friend', name: 'Sam', emoji: '👦', look: 'It is Sam. He is sad. He has lost his pup.', talk: 'My pup ran off! He is Bud. Can you find him? Bring him back to me.', wants: ['bud'], done: 'Sam hugs Bud. Bud licks Sam. Sam is so glad! Sam hugs you and Pip. Pip gets a lick on his chin!', win: true, after: 'Sam and Bud run and run.' },
  rug: { name: 'rug', emoji: '🟫', look: 'You lift the rug. It is a pup! He is a bit sad. He will not come.', find: ['pup'] },
  pup: { kind: 'friend', name: 'pup', emoji: '🐶', look: 'It is Bud. He is a tan pup with a black spot. He sits in the box.', talk: 'Bud will not get up. He wants ham. Get him a snack.', wants: ['ham'], done: 'Bud gulps the ham. He wags and wags. Then he will run with you!', gives: ['bud'], after: 'Bud wags.' },
  mom: { kind: 'friend', name: 'Mom', emoji: '👩', look: 'It is Mom. She has a bag.', talk: 'A pup? A pup will come for ham. Here is a bit of ham.', ask: [{ q: 'for ham', gives: ['ham'], a: 'Mom gives you a bit of ham. Pups love ham!' }] },
  ham: { name: 'ham', emoji: '🍖', take: true, look: 'It is a bit of ham.' },
  bud: { name: 'Bud the pup', emoji: '🐶', take: true, look: 'Bud runs next to you. He is glad.' }
 } } },

{ shelf: { lv: 0, em: '🐷', c: '#9c3d6f' }, story: {
 id: 'mud-on-rug', title: 'Mud on the Rug', scene: 'farm',
 intro: 'Pip is in your pocket. Oh, no! A pig got in, and the rug has mud on it! Mom will be cross.',
 start: 'den',
 rooms: [
  { id: 'den', name: 'The Den', text: 'You are in the den. A big pig sits on the rug. The rug has mud on it. Mud, mud, mud!', hint: 'Tap the pig. Can you get him back to his pen?', things: ['pig', 'rug2'], exits: [{ label: 'Go to the pen', to: 'pen' }, { label: 'Go to the tub', to: 'tub' }] },
  { id: 'pen', name: 'The Pen', text: 'You are at the pen. The pen has a gap. The pig got in at that gap. A bin of cobs is next to the pen.', hint: 'Tap the bin.', things: ['bin'], exits: [{ label: 'Go to the den', to: 'den' }] },
  { id: 'tub', name: 'The Tub', text: 'You are at the tub. It has hot suds in it. Mom is at the tub.', hint: 'Tap Mom.', things: ['mom2'], exits: [{ label: 'Go to the den', to: 'den' }] }
 ],
 things: {
  pig: { kind: 'friend', name: 'pig', emoji: '🐷', look: 'It is a big pig. He is pink, with mud on him. He sits on the rug.', talk: 'Grunt! The pig will not get up. Pigs love cobs. Get him a cob.', wants: ['cob'], done: 'The pig spots the cob. He jumps up and runs back to his pen. Then you can get the rug!', gives: ['rug'], after: 'The pig is in his pen.' },
  rug2: { name: 'rug', emoji: '🟫', look: 'It is the rug. It has mud on it. The pig sits on it.' },
  bin: { name: 'bin', emoji: '🪣', look: 'It is a bin of cobs. You get a cob.', find: ['cob'] },
  cob: { name: 'cob', emoji: '🌽', take: true, look: 'It is a cob. Pigs love cobs.' },
  rug: { name: 'rug with mud', emoji: '🟫', take: true, look: 'It is the rug. It has lots of mud on it.' },
  mom2: { kind: 'friend', name: 'Mom', emoji: '👩', look: 'It is Mom. She is at the tub.', talk: 'Is that mud on the rug? Get the rug, and we can scrub it in the tub.', wants: ['rug'], done: 'You and Mom scrub and scrub. Rub, rub, rub! The mud is off. The rug is fresh. Mom grins and says, That is the best rug! Pip gets in the suds. Splash!', win: true, after: 'The rug is on the rack in the sun.' }
 } } },

{ shelf: { lv: 0, em: '🐸', c: '#2f7d5b' }, story: {
 id: 'frog-on-log', title: 'Frog on a Log', scene: 'sea',
 intro: 'Pip is in your pocket. A frog is on a log in the pond. The log is stuck. The frog can not get back!',
 start: 'bank',
 rooms: [
  { id: 'bank', name: 'The Bank', text: 'You are on the bank of a pond. In the pond is a log. A frog is on the log. The log is stuck in the mud.', hint: 'Tap the frog.', things: ['frog'], exits: [{ label: 'Go to the shed', to: 'shed2' }, { label: 'Go to the hill', to: 'hill2' }] },
  { id: 'shed2', name: 'The Shed', text: 'You are at the shed. A big plank is in the shed. A rock is on the plank.', hint: 'Tap the rock. Can you get the plank?', things: ['rock'], exits: [{ label: 'Go to the bank', to: 'bank' }] },
  { id: 'hill2', name: 'The Hill', text: 'You are on a hill. Bugs zip and buzz. A fat duck is on the hill.', hint: 'Tap the duck.', things: ['duck'], exits: [{ label: 'Go to the bank', to: 'bank' }] }
 ],
 things: {
  frog: { kind: 'friend', name: 'frog', emoji: '🐸', look: 'It is a big frog. He is on a log. He is stuck.', talk: 'Glub! I am stuck on this log. It is a long hop. Can you get a plank, so I can hop back?', wants: ['plank'], done: 'You set the plank from the bank to the log. The frog hops, hop, hop, hop, back to the bank! He is so glad. Glub! Pip hops as well.', win: true, after: 'The frog sits on the bank. Glub.' },
  rock: { name: 'rock', emoji: '🪨', look: 'It is a big rock on the plank. You push and push. The rock rolls off! Then you can get the plank.', find: ['plank'] },
  plank: { name: 'plank', emoji: '🪵', take: true, look: 'It is a long plank. It can go from the bank to the log.' },
  duck: { kind: 'friend', name: 'duck', emoji: '🦆', look: 'It is a fat duck. She is on the hill.', talk: 'Quack! That frog is my pal. A plank is in the shed. A big rock is on it. Push the rock!' }
 } } },

{ shelf: { lv: 0, em: '🚚', c: '#3d6a9a' }, story: {
 id: 'duck-truck', title: 'The Duck and the Truck', scene: 'farm',
 intro: 'Pip is in your pocket. A duck hid in the back of a truck. The truck must go! Get the duck off the truck.',
 start: 'lot',
 rooms: [
  { id: 'lot', name: 'The Lot', text: 'You are at a lot. A red truck is in the lot. A duck is in the back of the truck. Dad has to get the truck to the mill.', hint: 'Tap the duck. Then tap Dad.', things: ['duck2', 'dad'], exits: [{ label: 'Run to the bins', to: 'bins' }, { label: 'Run to the pond', to: 'pond2' }] },
  { id: 'bins', name: 'The Bins', text: 'You are at the bins. One bin has grit in it. One bin has scraps in it.', hint: 'Tap the bins.', things: ['crumbbin'], exits: [{ label: 'Run to the lot', to: 'lot' }] },
  { id: 'pond2', name: 'The Pond', text: 'You are at the pond. It is wet and flat. The ducks swim in it. A mom duck is on the bank.', hint: 'Tap the mom duck.', things: ['momduck'], exits: [{ label: 'Run to the lot', to: 'lot' }] }
 ],
 things: {
  duck2: { kind: 'friend', name: 'duck', emoji: '🦆', look: 'It is a duck chick in the back of the truck. Quack!', talk: 'Quack! This truck is fun. I will not get off! Well, I will, for a snack.', wants: ['scraps'], done: 'The duck spots the scraps. Quack! She hops off the truck and runs to you.', gives: ['duckling'], after: 'Quack.' },
  dad: { kind: 'friend', name: 'Dad', emoji: '👨', look: 'It is Dad. He has the truck keys.', talk: 'I can not go with a duck in the truck! Get the duck off the truck, and get it back to the pond.' },
  crumbbin: { name: 'bin of scraps', emoji: '🪣', look: 'It is a bin of scraps. You get a bunch of scraps.', find: ['scraps'] },
  scraps: { name: 'scraps', emoji: '🍞', take: true, look: 'It is a bunch of scraps. Ducks love scraps.' },
  duckling: { name: 'duck chick', emoji: '🐤', take: true, look: 'The chick runs next to you. Quack!' },
  momduck: { kind: 'friend', name: 'mom duck', emoji: '🦆', look: 'It is a mom duck. She is cross. Quack, quack!', talk: 'Quack! Did you spot my duck chick? She ran off!', wants: ['duckling'], done: 'The chick runs to the mom duck. They swim off in the pond. Quack, quack! Dad honks the truck. Honk, honk! He can go to the mill. Pip yells to the ducks.', win: true, after: 'The ducks swim in the pond.' }
 } } },

{ shelf: { lv: 0, em: '🦀', c: '#b0802a' }, story: {
 id: 'dig-sand', title: 'Dig in the Sand', scene: 'sea',
 intro: 'Pip is in your pocket. Mom has a big wish. You want to get Mom a shell. The best shells are in the sand!',
 start: 'sand',
 rooms: [
  { id: 'sand', name: 'The Sand', text: 'You are on the sand. It is hot. Mom sits on a mat. A crab sits on a rock. The crab has a cup!', hint: 'Tap the crab. Can you get the cup?', things: ['mom3', 'crab'], exits: [{ label: 'Run to the dock', to: 'dock2' }, { label: 'Run to the dig spot', to: 'spot' }] },
  { id: 'dock2', name: 'The Dock', text: 'You are on the dock. A man has a net. He has lots of fish.', hint: 'Tap the man.', things: ['man'], exits: [{ label: 'Run to the sand', to: 'sand' }] },
  { id: 'spot', name: 'The Dig Spot', text: 'You are at a wet spot. The sand is soft. A shell is in it!', hint: 'You must have the cup to dig.', things: ['digspot'], exits: [{ label: 'Run to the sand', to: 'sand' }] }
 ],
 things: {
  mom3: { kind: 'friend', name: 'Mom', emoji: '👩', look: 'It is Mom. She is on the mat in the sun.', talk: 'It is fun to sit in the sun!', wants: ['shell'], done: 'You give Mom the shell. It is pink and has a twist. Mom hugs you. This is the best gift! she says. Pip hugs Mom as well.', win: true, after: 'Mom grabs the shell and hugs it.' },
  crab: { kind: 'friend', name: 'crab', emoji: '🦀', look: 'It is a red crab. He has a cup.', talk: 'Snip, snap! I will swap the cup for a fish.', wants: ['fish2'], done: 'Snip, snap! The crab gets the fish. You get the cup.', gives: ['cup'], after: 'The crab naps.' },
  man: { kind: 'friend', name: 'man', emoji: '🧔', look: 'It is a man with a net. He has lots of fish.', talk: 'Do you want a fish? Here you go!', ask: [{ q: 'for a fish', gives: ['fish2'], a: 'The man gives you a fish. Thanks!' }] },
  fish2: { name: 'fish', emoji: '🐟', take: true, look: 'It is a fish.' },
  cup: { name: 'cup', emoji: '🪣', take: true, look: 'It is a red cup. You can dig with it.', giveVerb: 'Dig with' },
  digspot: { kind: 'friend', name: 'wet sand', emoji: '🏝️', look: 'It is soft, wet sand. Dig!', talk: 'You must have the cup to dig.', wants: ['cup'], done: 'Dig, dig, dig! In the sand is a shell! It is pink, with a twist.', gives: ['shell'], after: 'It is a big pit in the sand.' },
  shell: { name: 'shell', emoji: '🐚', take: true, look: 'It is a pink shell with a twist. Mom will love it.' }
 } } },

{ shelf: { lv: 0, em: '⛵', c: '#2f4f8a' }, story: {
 id: 'ship-fog', title: 'The Ship in the Fog', scene: 'sea',
 intro: 'Pip is in your pocket. Fog is thick on the dock. Dad is on his ship. He can not spot the dock!',
 start: 'dock3',
 rooms: [
  { id: 'dock3', name: 'The Dock', text: 'You are on the dock. Fog is thick. You can not spot the ship, but it has a bell. Ding! Dad is on the ship.', hint: 'Tap the ship. Dad must have a lamp to spot the dock.', things: ['ship'], exits: [{ label: 'Go to the hut', to: 'hut3' }, { label: 'Go to the shop', to: 'shop3' }] },
  { id: 'hut3', name: 'The Hut', text: 'You are in the hut. It is dim. A lamp is on a shelf. It is not lit.', hint: 'Tap the lamp. Say LIT, and it will be lit.', things: ['lamp'], exits: [{ label: 'Go to the dock', to: 'dock3' }] },
  { id: 'shop3', name: 'The Shop', text: 'You are at the shop. Gran is at the shop. She has a bell.', hint: 'Tap Gran.', things: ['gran'], exits: [{ label: 'Go to the dock', to: 'dock3' }] }
 ],
 things: {
  ship: { kind: 'friend', name: 'ship', emoji: '⛵', look: 'You can not spot the ship. It is in the fog. Dad yells to you.', talk: 'Dad yells, I can not spot the dock! Get a lamp! Hold it up!', wants: ['lamp_lit'], done: 'You hold up the lamp. It is red and big in the fog. Dad spots it! The ship gets to the dock. Bump! Dad hops off and hugs you. You got me back! Pip claps.', win: true, after: 'The ship is at the dock.' },
  lamp: { name: 'lamp', emoji: '🏮', take: true, look: 'It is a red lamp. It is not lit. On it is a tag. It says: Say LIT.', read: 'Say LIT.', magicWord: 'lit', magicText: 'You say LIT. The lamp is lit! It is red and big.', becomes: 'lamp_lit' },
  lamp_lit: { name: 'lit lamp', emoji: '🔴', take: true, look: 'The lamp is lit. It is red and big.' },
  gran: { kind: 'friend', name: 'Gran', emoji: '👵', look: 'It is Gran. She has a bell.', talk: 'In fog, a ship must have a lamp. The lamp is in the hut. Say LIT, and it will be lit.' }
 } } },

{ shelf: { lv: 0, em: '🎣', c: '#1d6e7a' }, story: {
 id: 'fish-for-dad', title: 'Fish for Dad', scene: 'sea',
 intro: 'Pip is in your pocket. Dad is sick in bed. He wants fish for lunch. Can you get a fish?',
 start: 'bed',
 rooms: [
  { id: 'bed', name: 'The Bed', text: 'You are in the hut. Dad is in bed. He is sick. He has a hot cup.', hint: 'Tap Dad.', things: ['dad2'], exits: [{ label: 'Run to the shed', to: 'shed3' }, { label: 'Run to the pond', to: 'pond3' }] },
  { id: 'shed3', name: 'The Shed', text: 'You are in the shed. A rod is in the shed. A can of mud is on the shelf.', hint: 'Tap the can.', things: ['can'], exits: [{ label: 'Run to the hut', to: 'bed' }] },
  { id: 'pond3', name: 'The Pond', text: 'You are at the pond. The fish swim and splash. A big fish is in the pond.', hint: 'You must have a bug.', things: ['pondfish'], exits: [{ label: 'Run to the hut', to: 'bed' }] }
 ],
 things: {
  dad2: { kind: 'friend', name: 'Dad', emoji: '🤒', look: 'It is Dad. He is sick in bed. He has a red cap.', talk: 'I am sick. I want a fish for lunch. The rod is in the shed. Get a bug, and get a fish.', wants: ['fish3'], done: 'You give Dad the fish. Dad gets up. You and Dad set the fish in a hot pan. Yum! Dad is not as sick. Thanks, kid! he says. Pip gets a bit of fish as well.', win: true, after: 'Dad naps. He is glad.' },
  can: { name: 'can of mud', emoji: '🥫', look: 'It is a can of mud. A bug is in it!', find: ['bug'] },
  bug: { name: 'bug', emoji: '🪱', take: true, look: 'It is a big bug. Fish love bugs.' },
  pondfish: { kind: 'friend', name: 'big fish', emoji: '🐟', look: 'It is a big fish. It swims in the pond.', talk: 'Splash! The fish swims past. It wants a snack.', wants: ['bug'], done: 'Plop! The bug is on the rod. Tug, tug! You get the fish!', gives: ['fish3'], after: 'Splash.' },
  fish3: { name: 'fish', emoji: '🐟', take: true, look: 'It is a big fish for Dad.' }
 } } },
/* ===================== Stage 4 ===================== */

{ shelf: { lv: 1, em: '🪁', c: '#c0503a' }, story: {
 id: 'kite-tree', title: 'The Kite in the Tree', scene: 'farm',
 words: ['ladder'], intro: 'Pip is in your pocket. “Look!” he says. “Your kite is stuck up in the big oak tree. How will we get it down?”',
 start: 'field',
 rooms: [
  { id: 'field', name: 'The Field', text: 'You are in a big green field. The wind blows and blows. A tall oak tree stands in the field. Your red kite is stuck at the top. Its tail flaps in the breeze.', hint: 'Look at the kite. Then ask for help.', things: ['kite_stuck', 'oak', 'ned'], exits: [{ label: 'Go up the ladder to the top of the oak', to: 'top', needs: 'climb', blocked: 'The lowest branch is way too high. You need a ladder.' }, { label: 'Go to the barn', to: 'barn' }, { label: 'Go to the pond', to: 'pond4' }, { label: 'Go to the house', to: 'house' }] },
  { id: 'barn', name: 'The Barn', text: 'The barn is big and red. It smells like hay. A goat, Pete, eats oats. A long pole leans by the gate. A rope hangs on a hook.', hint: 'Talk to Pete. He might help.', things: ['pete', 'pole'], exits: [{ label: 'Go back to the field', to: 'field' }] },
  { id: 'pond4', name: 'The Pond', text: 'You are at a pond with tall reeds. A blue crane stands on one leg. Three ducks float by. An old board is stuck in the mud.', hint: 'Read the board.', things: ['heron', 'sign4'], exits: [{ label: 'Go back to the field', to: 'field' }] },
  { id: 'house', name: 'The House', text: 'You are in Gran’s house. Gran bakes a pie. The house smells sweet. A box with a bow sits on the bench.', hint: 'Talk to Gran. Look at the box.', things: ['gran2', 'giftbox'], exits: [{ label: 'Go back to the field', to: 'field' }] },
  { id: 'top', name: 'Up in the Oak', text: 'You go up the ladder, one rung at a time. Now you are high in the oak tree. You can see the whole farm! The kite is right in front of you, caught on a twig.', hint: 'Use the pole to free the kite.', things: ['kite_branch'], exits: [{ label: 'Go back down', to: 'field' }] }
 ],
 things: {
  kite_stuck: { name: 'stuck kite', emoji: '🪁', look: 'Your red kite is way up high. It is caught on a branch at the top of the oak. You can not reach it from here.' },
  oak: { kind: 'friend', name: 'oak tree', emoji: '🌳', look: 'The oak tree is so tall! Its bark is rough and gray. Each branch is too high to reach.', talk: 'The leaves shake in the wind. You need a way to get up.', wants: ['ladder'], done: 'You lean the ladder on the oak tree. Now you can go up!', gives: ['climb'], after: 'The ladder leans on the oak.' },
  ned: { kind: 'friend', name: 'Ned', emoji: '👦', look: 'Ned sits by the oak. He is five. His face is red from crying. It was his turn to fly the kite when it got stuck.', talk: '“My kite!” Ned sniffs. “I let go of the string. It is my fault. Can you get it down?”', wants: ['kite3'], done: 'You hand Ned the kite. He wipes his eyes and smiles a huge smile. Then you and Ned run in the field, and the wind lifts the kite up, up, up to the blue sky. This time, you both hold the string. Pip waves at the kite from your pocket.', win: true, after: 'The kite flies high in the sky.' },
  climb: { name: 'way up the tree', emoji: '🪜', take: true, look: 'The ladder is on the tree. You can go up.' },
  pete: { kind: 'friend', name: 'Pete the goat', emoji: '🐐', look: 'Pete is a white goat with a long beard. He eats oats from a pail.', talk: '“Maaa!” says Pete. “I see your kite in the tree. Grab that pole. It has a hook at the end. And Gran has a ladder that folds up small.”' },
  pole: { name: 'long pole', emoji: '🦯', take: true, look: 'A long pole with a hook at the end. It is just right to reach high things.', useOn: { kite_branch: { text: 'You reach out with the pole. The hook snags the kite string. Tug, tug, and the kite comes free! You hold it tight.', becomes: 'kite3' } } },
  heron: { kind: 'friend', name: 'crane', emoji: '🦩', look: 'The crane is tall and blue and still. She does not blink.', talk: '“Kites like to fly,” says the crane, “but trees like to keep them. You will need to go up to get it.”' },
  sign4: { name: 'board', emoji: '🪧', look: 'An old board stuck in the mud.', read: 'Gran keeps a strange ladder in a box. Say GROW, and it will grow tall.' },
  gran2: { kind: 'friend', name: 'Gran', emoji: '👵', look: 'Gran has flour on her nose. She rolls out pie dough.', talk: '“A kite in the oak?” says Gran. “Take my small ladder in the box. Say GROW to it, and up it goes!”' },
  giftbox: { name: 'box with a bow', emoji: '🎁', look: 'You lift the lid of the box. In it is a tiny ladder, as small as your hand!', find: ['tinyladder'] },
  tinyladder: { name: 'tiny ladder', emoji: '🪜', take: true, look: 'A tiny ladder, so small it can fit in your pocket. A tag on it says: Say GROW.', magicWord: 'grow', magicText: 'You say GROW. The ladder grows and grows, till it is so tall it can reach the top of the oak tree!', becomes: 'ladder' },
  ladder: { name: 'tall ladder', emoji: '🪜', take: true, look: 'A tall ladder. It can reach high up in the oak.', giveVerb: 'Lean it on' },
  kite_branch: { name: 'kite on the twig', emoji: '🪁', look: 'Your kite is caught on a twig. It is just out of reach of your hand.' },
  kite3: { name: 'red kite', emoji: '🪁', take: true, look: 'Your red kite is free! Its tail flaps in the wind.', giveVerb: 'Fly' }
 } } },

{ shelf: { lv: 1, em: '🐐', c: '#7a5a2a' }, story: {
 id: 'goat-roof', title: 'The Goat on the Roof', scene: 'farm',
 intro: 'Pip is in your pocket. He points up and squeaks. “There is a goat on the roof of the shed! How did she get up there?”',
 start: 'yard2',
 rooms: [
  { id: 'yard2', name: 'The Farm', text: 'You are at the farm. A goat, Daisy, stands on the roof of the shed. She eats the green moss that grows on top. She does not want to come down. Jo waves her hat.', hint: 'Talk to Jo and to Daisy.', things: ['jo', 'daisy'], exits: [{ label: 'Go to the plot', to: 'garden2' }, { label: 'Go to the hay loft', to: 'loft2' }, { label: 'Go to the well', to: 'well' }] },
  { id: 'garden2', name: 'The Plot', text: 'The plot is full of beans and beets and peas in rows. A straw man wears an old blue coat. At the end of a row, there is a big green cabbage.', hint: 'Look at the cabbage. Goats love green leaves.', things: ['cabbage', 'scarecrow'], exits: [{ label: 'Go back to the farm', to: 'yard2' }] },
  { id: 'loft2', name: 'The Hay Loft', text: 'You go up to the hay loft. It is dusty and warm. Bales of hay stack up high. A plank leads from the loft door to the roof of the shed. That must be how Daisy got up!', hint: 'Look at the plank.', things: ['plank2', 'mouse'], exits: [{ label: 'Go down to the farm', to: 'yard2' }] },
  { id: 'well', name: 'The Well', text: 'An old stone well stands by the gate. A pail hangs on a rope. Cut in the stone are some words.', hint: 'Read the words on the well.', things: ['wellstone'], exits: [{ label: 'Go back to the farm', to: 'yard2' }] }
 ],
 things: {
  jo: { kind: 'friend', name: 'Jo', emoji: '👩‍🌾', look: 'Jo has a straw hat and muddy boots. She looks up at the roof and shakes her head.', talk: '“That silly goat!” says Jo. “She will eat the whole roof. Can you get her down? I need her home at milk time.”', wants: ['daisy_down'], done: 'Daisy trots up to Jo and licks her hand. Jo laughs and hugs her. “Thank you!” she says. “You are a fine farm hand. Come and have a glass of goat milk.” Pip makes a face. He likes cheese more.', win: true, after: 'Daisy is in her pen at last.' },
  daisy: { kind: 'friend', name: 'Daisy', emoji: '🐐', look: 'Daisy is a brown goat with one white ear. She chews moss on the roof.', talk: '“Maaa,” says Daisy. She will not come down, not for a thing. She needs a treat, and a safe way down.', wants: ['cabbage_leaves', 'plank_down'], more: 'Daisy sniffs. She wants more than that.', done: 'Daisy sees the green leaves. She steps on the plank and trots down, slow and safe. She eats the leaves out of your hand.', gives: ['daisy_down'], after: 'Daisy is down.' },
  daisy_down: { name: 'Daisy, at your side', emoji: '🐐', take: true, look: 'Daisy walks next to you and chews.' },
  cabbage: { name: 'cabbage', emoji: '🥬', look: 'A big green cabbage. You pull off some leaves. Goats love them.', find: ['cabbage_leaves'] },
  cabbage_leaves: { name: 'cabbage leaves', emoji: '🥬', take: true, look: 'Fresh green cabbage leaves.', giveVerb: 'Hold up' },
  scarecrow: { name: 'straw man', emoji: '🧑‍🌾', look: 'The straw man has a squash for a head and a big smile. Crows sit on his arms. He is not very scary.' },
  plank2: { name: 'plank', emoji: '🪵', look: 'A wide plank goes from the hay loft door to the roof. It is too short to reach the ground. But it is too short!' },
  mouse: { kind: 'friend', name: 'loft mouse', emoji: '🐭', look: 'A small brown mouse peeks out of the hay. Pip waves at her.', talk: '“Daisy came up the plank,” squeaks the mouse. “But she fears to go down it. It is too steep. The old well has a trick.”' },
  wellstone: { name: 'old well', emoji: '🪣', look: 'An old stone well. Cut in it are words.', read: 'To make a plank long, put it in the pail and say STRETCH.', find: ['bucket'] },
  bucket: { name: 'pail', emoji: '🪣', take: true, look: 'An old wood pail. There is a short plank inside! It says: Say STRETCH.', magicWord: 'stretch', magicText: 'You say STRETCH. The plank in the pail grows long and wide. Now it can reach from the roof all the way down to the ground!', becomes: 'plank_down' },
  plank_down: { name: 'long plank', emoji: '🪵', take: true, look: 'A long, wide plank. It can go from the roof to the ground.', giveVerb: 'Set out' }
 } } },
{ shelf: { lv: 1, em: '🌧️', c: '#3d6a9a' }, story: {
 id: 'rain-boat', title: 'Rain on the Boat', scene: 'sea',
 words: ['ladder', 'cabin'], intro: 'Pip is in your pocket. You and Gramps are on his small boat. Then the rain comes. Drip, drip, drip! “Oh no,” says Gramps. “The roof leaks!”',
 start: 'cabin3',
 rooms: [
  { id: 'cabin3', name: 'The Boat Cabin', text: 'You are in the cabin of the boat. Rain drips from a hole in the roof. A pool of rain grows on the floor. Gramps holds a cup by the leak. The cup fills up fast.', hint: 'Talk to Gramps. You need to fix the leak.', things: ['grandpa3', 'leak'], exits: [{ label: 'Go out on the deck', to: 'deck' }, { label: 'Go down to the hold', to: 'hold' }] },
  { id: 'deck', name: 'The Deck', text: 'Rain falls hard on the deck. The boat rocks on the waves. A gull sits on the rail. She is wet and grumpy. A coil of rope lies by the mast.', hint: 'Talk to the gull. She sees a lot from up high.', things: ['gull', 'rope2'], exits: [{ label: 'Go up the small ladder to the roof', to: 'roof' }, { label: 'Go back in the cabin', to: 'cabin3' }] },
  { id: 'hold', name: 'The Hold', text: 'The hold is dark and smells of fish and tar. Boxes and crates stack up high. A big tin can sits on a shelf. An old trunk is by the wall.', hint: 'Look in the trunk and on the shelf.', things: ['trunk2', 'tarcan'], exits: [{ label: 'Go up to the cabin', to: 'cabin3' }] },
  { id: 'roof', name: 'On the Roof', text: 'You go up a small ladder to the roof of the cabin. The rain is cold on your face. You can see the hole. It is as big as your fist.', hint: 'Patch the hole.', things: ['hole'], exits: [{ label: 'Go back down', to: 'deck' }] }
 ],
 things: {
  grandpa3: { kind: 'friend', name: 'Gramps', emoji: '👴', look: 'Gramps has a white beard and a blue cap. He holds a cup by the leak.', talk: '“We need to patch that hole,” says Gramps. “There is a patch in my old trunk, down in the hold. And tar to stick it. Be quick!”', wants: ['done_patch'], done: 'Gramps looks up. No more drips! He hugs you, and your coat is wet, and his beard is wet, and Pip is wet. “Well done, mate,” he says. He makes you hot tea on the small stove. The rain drums on the roof, but inside it is snug and dry.', win: true, after: 'The cabin is dry and snug.' },
  leak: { name: 'leak', emoji: '💧', look: 'Drip, drip, drip. The rain comes in through a hole in the roof. The pool on the floor gets deep.' },
  gull: { kind: 'friend', name: 'gull', emoji: '🐦', look: 'A white gull with gray wings. She is wet.', talk: '“Squawk! The hole is on the roof,” says the gull. “Go up the small ladder by the mast. I saw it from up high.”', ask: [{ q: 'how to get on the roof', a: '“There is a ladder by the mast,” says the gull. “Hold on tight. The boat rocks.”', sets: 'knowsroof' }] },
  rope2: { name: 'rope', emoji: '🪢', look: 'A coil of wet rope. Next to it, a small ladder leads up to the cabin roof.', find: ['ladder2b'] },
  ladder2b: { name: 'small ladder', emoji: '🪜', look: 'A short ladder up to the cabin roof.' },
  trunk2: { name: 'old trunk', emoji: '🧳', look: 'You lift the lid of the old trunk. Inside are wool socks, a map, and a square of thick cloth. A note is on the cloth.', find: ['patch'] },
  patch: { name: 'patch', emoji: '🟫', take: true, look: 'A square of thick cloth. A note on it says: Put me on a hole and say SEAL.', magicWord: 'seal', magicText: 'You say SEAL. The patch glows, and then it sticks tight. It will not come off!', becomes: 'patch_ready' },
  patch_ready: { name: 'sticky patch', emoji: '🟫', take: true, look: 'The patch is warm and sticky. It is ready to seal a hole.', giveVerb: 'Press on' },
  tarcan: { name: 'can of tar', emoji: '🥫', look: 'A tin can of sticky black tar. It is old and dry. You will not need it.' },
  hole: { kind: 'friend', name: 'hole', emoji: '🕳️', look: 'A hole in the roof, as big as your fist. Rain pours in.', talk: 'The rain goes in, in, in.', wants: ['patch_ready'], done: 'You press the patch on the hole. It sticks tight! No more rain gets in.', gives: ['done_patch'], after: 'The patch is on tight.' },
  done_patch: { name: 'good news for Gramps', emoji: '✅', take: true, look: 'No more leak! Go and tell Gramps.', giveVerb: 'Tell' }
 } } },

{ shelf: { lv: 1, em: '🌱', c: '#3f6b28' }, story: {
 id: 'seed-thief', title: 'The Seed Thief', scene: 'farm',
 words: ['squirrel', 'sunflower'], intro: 'Pip is in your pocket. You put sweet pea seeds in Mom’s pea patch. But at dawn, the seeds are gone! Someone dug them up. Who could the seed thief be?',
 start: 'garden3',
 rooms: [
  { id: 'garden3', name: 'The Pea Patch', text: 'You are in the pea patch. Your row of sweet peas is all dug up. There are small holes in the dirt. Small tracks lead off from the holes. Mom pulls weeds from the beans.', hint: 'Look at the tracks. Talk to Mom.', things: ['mom4', 'tracks2'], exits: [{ label: 'Trail the tracks to the fence', to: 'fence' }, { label: 'Go to the shed', to: 'shed4' }] },
  { id: 'fence', name: 'The Fence', text: 'The tracks go to the old wood fence. A blue jay sits on the fence post. He has a seed in his beak!', hint: 'Talk to the blue jay. Is he the thief?', things: ['jay'], exits: [{ label: 'Go back to the pea patch', to: 'garden3' }, { label: 'Trail the tracks to the oak tree', to: 'oak2' }] },
  { id: 'oak2', name: 'The Oak Tree', text: 'The tracks end at the oak tree. A squirrel peeks out of a hole in the trunk. She has fat cheeks. By the tree is a pile of nuts and seeds.', hint: 'Talk to the squirrel.', things: ['squirrel', 'pile'], exits: [{ label: 'Go back to the fence', to: 'fence' }] },
  { id: 'shed4', name: 'The Shed', text: 'The shed is full of pots and tools. A bag of sunflower seeds sits on a shelf. A seed pack with peas on it is there too, with a few seeds left.', hint: 'Take what you need.', things: ['sunseeds', 'packet'], exits: [{ label: 'Go back to the pea patch', to: 'garden3' }] }
 ],
 things: {
  mom4: { kind: 'friend', name: 'Mom', emoji: '👩', look: 'Mom has dirt on her hands and a hat on her head.', talk: '“Oh dear, your peas!” says Mom. “A pest was hungry. Find out who. Then we can plant them once more.”', wants: ['peaseeds'], done: 'You and Mom plant the seeds once more. You plant them one by one. You make a neat row. The squirrel peeks out from the oak. Her cheeks are full of sunflower seeds. She leaves the peas be. In June, the peas grow up the fence. They are pink and red. They smell so sweet! Pip stops to sniff them.', win: true, after: 'The new row of peas is in.' },
  tracks2: { name: 'tracks', emoji: '🐾', look: 'Small tracks in the dirt. They have tiny toes. They do not look like bird feet. They go to the fence.', lookNote: 'The tracks have tiny toes. Not a bird.' },
  jay: { kind: 'friend', name: 'blue jay', emoji: '🐦', look: 'A bright blue jay with a seed in his beak. He looks guilty.', talk: '“Not me!” says the jay. “I eat seed from a tray. My feet do not make tracks like that. Ask the squirrel in the oak.”' },
  squirrel: { kind: 'friend', name: 'squirrel', emoji: '🐿️', look: 'A gray squirrel with a big fluffy tail and fat cheeks.', talk: '“I am the seed thief,” the squirrel says. Her ears droop. “I am sorry. I was so hungry. Cold days will come. Give me seeds of my own. Then I will give your peas back.”', wants: ['sunflower'], done: 'The squirrel takes the seeds. She stuffs them in her cheeks. Then she digs in her pile. She gives back your sweet pea seeds, each one.', gives: ['peaseeds'], after: 'The squirrel chews and chews.' },
  pile: { name: 'pile of seeds', emoji: '🌰', look: 'A pile of nuts and seeds. Your sweet pea seeds are in there too! But the squirrel keeps watch on them.' },
  sunseeds: { name: 'bag of sunflower seeds', emoji: '🌻', look: 'A big bag of sunflower seeds. The bag is shut tight. A tag says: Say SHARE.', magicWord: 'share', magicText: 'You say SHARE. The bag pops wide! You scoop out some seeds.', magicFind: ['sunflower'] },
  sunflower: { name: 'sunflower seeds', emoji: '🌻', take: true, look: 'Some sunflower seeds. Squirrels love them.' },
  packet: { name: 'seed pack', emoji: '📦', look: 'A seed pack with a picture of pink sweet peas. It is empty now.' },
  peaseeds: { name: 'sweet pea seeds', emoji: '🌱', take: true, look: 'Your sweet pea seeds, back at last! Round and green.' }
 } } },

{ shelf: { lv: 1, em: '🚂', c: '#5a3d7a' }, story: {
 id: 'night-train', title: 'The Night Train', scene: 'book',
 words: ['conductor', 'button', 'window'], intro: 'Pip is in your pocket. You are on a night train to see Aunt May. It is late, and the train rocks like a crib. Then you hear a cry down the hall. A small boy has lost his teddy bear!',
 start: 'bunk',
 rooms: [
  { id: 'bunk', name: 'Your Bunk', text: 'You are in your small room on the train. There are two bunks, one high and one low. Out the window, you see the moon and dark trees go by. The train goes click-clack, click-clack.', hint: 'Go to the hall to see who cries.', things: ['window2'], exits: [{ label: 'Go to the hall', to: 'hall3' }] },
  { id: 'hall3', name: 'The Hall', text: 'The hall is long and thin, with doors on the left and windows on the right. A boy in a blue robe sits on the floor. He cries. A conductor in a cap comes down the hall.', hint: 'Talk to the boy and the conductor.', things: ['boy', 'conductor'], exits: [{ label: 'Go back to your bunk', to: 'bunk' }, { label: 'Go to the food car', to: 'dining' }, { label: 'Go to the bag car', to: 'baggage' }] },
  { id: 'dining', name: 'The Food Car', text: 'The food car has small booths with white cloths and lamps. It is empty now. A cook wipes the bar. There are bits of roll in one booth, and a blue chalk on the floor.', hint: 'Talk to the cook. Look at the booth.', things: ['cook', 'crumbs2'], exits: [{ label: 'Go back to the hall', to: 'hall3' }] },
  { id: 'baggage', name: 'The Bag Car', text: 'The bag car is dark and full of bags and boxes. There is a big cage. A dog sleeps in it. The door at the end has a lock. A note hangs on it.', hint: 'Read the note. Is the bear in here?', things: ['dog2', 'sign5', 'bags'], exits: [{ label: 'Go back to the hall', to: 'hall3' }] }
 ],
 things: {
  window2: { name: 'window', emoji: '🪟', look: 'Out the window, the moon is round and white. Trees and hills go by in the dark. A small town with gold lights zips past.' },
  boy: { kind: 'friend', name: 'Leo', emoji: '👦', look: 'The boy is five or so. His name is Leo. He has a sleepy face and wet eyes.', talk: '“I lost Mr. Buttons,” Leo sobs. “He is my bear. I had him when we ate. Now he is gone. I can not sleep if he is not here!”', wants: ['bear'], done: 'Leo hugs Mr. Buttons so hard that the bear squeaks. “Thank you!” he says. His mom comes out and takes him back to bed. Soon he sleeps. You go back to your own bunk. The train rocks, click-clack, and soon you and Pip sleep as well.', win: true, after: 'Leo sleeps with Mr. Buttons.' },
  conductor: { kind: 'friend', name: 'conductor', emoji: '👮', look: 'The conductor wears a blue cap and has a gold watch on a chain.', talk: '“A lost bear?” says the conductor. “Lost things go to the bag car. But we lock that door at night. Here is my key.”', ask: [{ q: 'for the key', gives: ['trainkey'], a: 'The conductor hands you a small gold key. “Bring it back,” he says, and winks.' }] },
  cook: { kind: 'friend', name: 'cook', emoji: '👨‍🍳', look: 'The cook has a tall white hat. He wipes the bar and hums a tune.', talk: '“A bear in red pants?” says the cook. “I found him by the plates and gave him to the conductor. He took him to the bag car for lost things.”' },
  crumbs2: { name: 'bits and chalk', emoji: '🖍️', look: 'Bits of a roll, and a blue chalk. This must be where Leo ate.' },
  dog2: { name: 'big dog', emoji: '🐕', look: 'A big sleepy dog in a cage. He snores. Shh! Do not wake him.' },
  sign5: { name: 'note', emoji: '🪧', look: 'A note on the door with the lock.', read: 'LOST AND FOUND. Use the key on the box, then say POP.' },
  trainkey: { name: 'gold key', emoji: '🔑', take: true, look: 'A small gold key from the conductor.', useOn: { bags: { text: 'The key fits the lost-and-found box in back of the bags.', becomes: 'lostbox' } } },
  bags: { name: 'pile of bags', emoji: '🧳', look: 'Bags and boxes stack up high. In back of them is a small box with a lock and a note: LOST AND FOUND.' },
  lostbox: { name: 'lost and found box', emoji: '📦', look: 'The lock is off, but the lid is stuck. Say POP.', magicWord: 'pop', magicText: 'You say POP. The lid pops up. In it are gloves, a hat, and a small brown bear in red pants!', magicFind: ['bear'] },
  bear: { name: 'Mr. Buttons', emoji: '🧸', take: true, look: 'A small brown bear in red pants, with button eyes. It is Mr. Buttons!' }
 } } },
{ shelf: { lv: 1, em: '🐌', c: '#8a6a00' }, story: {
 id: 'snail-mail', title: 'Snail Mail', scene: 'farm',
 words: ['birthday'], intro: 'Pip is in your pocket. It is Gran’s birthday. You made her a card. But the mail is so slow! Sal the snail will take it. Can you help Sal get the card to Gran in time?',
 start: 'porch',
 rooms: [
  { id: 'porch', name: 'Your Porch', text: 'You are on your porch. The card for Gran is in your hand. Sal the snail is on the step. She has a tiny mail bag on her shell. She is very, very slow.', hint: 'Talk to Sal.', things: ['sal', 'card'], exits: [{ label: 'Walk down the lane', to: 'lane' }] },
  { id: 'lane', name: 'The Lane', text: 'The lane is long and dusty. Tall weeds grow on each side. A big pool blocks the way. A frog sits by the pool. He reads the news.', hint: 'Talk to the frog. How can a snail cross a pool?', things: ['frog2', 'puddle', 'weeds'], exits: [{ label: 'Go back to the porch', to: 'porch' }, { label: 'Go on to the field', to: 'meadow', needs: 'leafboat', blocked: 'The pool is too wide for Sal. You need a way to float her across.' }] },
  { id: 'meadow', name: 'The Field', text: 'The field is full of white blooms. Bees hum. A hill rises at the end, with Gran’s blue house on top. It is a steep hill for a snail.', hint: 'Find a quick way up the hill.', things: ['beetle', 'daisies'], exits: [{ label: 'Go back to the lane', to: 'lane' }, { label: 'Go up the hill to Gran’s house', to: 'gran', needs: 'ride', blocked: 'The hill is too steep for Sal. She would take all day! Find a quick way.' }] },
  { id: 'gran', name: 'Gran’s House', text: 'Gran’s house is blue, with a red door and a cat on the step. Gran is in the yard. She picks roses. She waves when she sees you.', hint: 'Give the card to Gran.', things: ['gran3'], exits: [{ label: 'Go back down the hill', to: 'meadow' }] }
 ],
 things: {
  sal: { kind: 'friend', name: 'Sal the snail', emoji: '🐌', look: 'Sal is a snail with a stripe on her shell. She wears a tiny blue mail cap.', talk: '“I will take the card,” says Sal. “But I am slow, and the way is long. It may take me a week! Carry me, and help me past the hard parts.”', wants: ['card'], done: 'Sal tucks the card in her tiny bag. You pick her up and set her on your hand. She is cool and a bit slimy. Off you go!', gives: ['salwith'], after: 'Sal rides on your hand.' },
  card: { name: 'card', emoji: '💌', take: true, look: 'A card you made for Gran. It has a pink cake on it. Inside it says: HAPPY BIRTHDAY, GRAN. I LOVE YOU.' },
  salwith: { name: 'Sal, on your hand', emoji: '🐌', take: true, look: 'Sal rides on your hand. She has Gran’s card in her bag.', giveVerb: 'Give' },
  frog2: { kind: 'friend', name: 'frog', emoji: '🐸', look: 'A green frog in specs. He reads the news.', talk: '“A snail can not swim,” says the frog. “But a snail can sail! Get a big leaf from the weeds. Say FLOAT, and it will be a boat.”' },
  puddle: { name: 'pool', emoji: '💧', look: 'A wide, muddy pool. It is too big for a snail to cross.' },
  weeds: { name: 'weeds', emoji: '🌿', look: 'Tall weeds with big flat leaves. You pick a big, wide leaf. It is as wide as a plate.', find: ['leaf'] },
  leaf: { name: 'big leaf', emoji: '🍃', take: true, look: 'A big, flat, green leaf. The frog said: say FLOAT.', magicWord: 'float', magicText: 'You say FLOAT. The leaf curls up at the rim, like a small boat. You set Sal in it, and it sails to the far side of the pool! You hop the pool and pick Sal up on the far side.', becomes: 'leafboat' },
  leafboat: { name: 'leaf boat', emoji: '⛵', take: true, look: 'A green leaf that curls up like a boat. Sal likes to sail.' },
  daisies: { name: 'blooms', emoji: '🌼', look: 'White blooms with gold hearts. You pick one for Gran.', find: ['daisy2'] },
  daisy2: { name: 'bloom', emoji: '🌼', take: true, look: 'A white bloom for Gran.' },
  beetle: { kind: 'friend', name: 'bug', emoji: '🪲', look: 'A big shiny green bug with wings. He sits on a bloom.', talk: '“I can fly Sal up the hill,” hums the bug. “But I am hungry. Do you have a bloom for me?”', wants: ['daisy2'], done: 'The bug chews the bloom. “Hop on!” he hums. Sal gets on his back. You run up the hill, and the bug flies by you!', gives: ['ride'], after: 'The bug hums.' },
  ride: { name: 'bug ride', emoji: '🪲', take: true, look: 'Sal rides on the bug. They will go up the hill fast!' },
  gran3: { kind: 'friend', name: 'Gran', emoji: '👵', look: 'Gran has white curls and a big straw hat. She holds a bunch of roses.', talk: '“Hi, my dear!” says Gran. “And who is this small snail?”', wants: ['salwith'], done: 'Sal hands Gran the card from her tiny bag. Gran lifts the flap and smiles. “This is the best card yet,” she says. “And the best mail snail as well!” Gran gives Sal a fresh lettuce leaf. She gives you and Pip a slice of birthday cake. Sal says it is the best trip she has had.', win: true, after: 'Gran sets the card on her shelf.' }
 } } },

{ shelf: { lv: 1, em: '🐝', c: '#b8862a' }, story: {
 id: 'queen-bee-cake', title: 'A Cake for Queen Bee', scene: 'farm',
 words: ['birthday', 'honey', 'berries', 'blueberry'], intro: 'Pip is in your pocket. The bees in the yard hive are sad. It is Queen Bee’s birthday, and they have no cake! A bee zips up to you. “Can you help us bake one?” she asks.',
 start: 'hive',
 rooms: [
  { id: 'hive', name: 'The Hive', text: 'You are by the hive. It hums and hums. Bees fly in and out. A small bee, Bea, sits on a leaf. She looks sad.', hint: 'Talk to Bea.', things: ['bea'], exits: [{ label: 'Go to the house', to: 'kitchen2' }, { label: 'Go to the hen house', to: 'henhouse' }, { label: 'Go to the berry patch', to: 'berries' }] },
  { id: 'kitchen2', name: 'The House', text: 'You are in the house. There is a big bowl on the bench. A sack of flour sits on the shelf. The stove is cold. A recipe card is on the wall.', hint: 'Read the recipe. Take the flour.', things: ['recipe', 'flour', 'bowl'], exits: [{ label: 'Go back to the hive', to: 'hive' }] },
  { id: 'henhouse', name: 'The Hen House', text: 'The hen house is warm and smells of straw. A red hen sits on her nest. She clucks at you.', hint: 'Talk to the hen.', things: ['hen'], exits: [{ label: 'Go back to the hive', to: 'hive' }] },
  { id: 'berries', name: 'The Berry Patch', text: 'Blueberry shrubs grow in a row. The berries are fat and ripe. A bird sits on a branch and eats them.', hint: 'Pick some berries.', things: ['bush', 'bird'], exits: [{ label: 'Go back to the hive', to: 'hive' }] }
 ],
 things: {
  bea: { kind: 'friend', name: 'Bea', emoji: '🐝', look: 'Bea is a small bee with fuzzy gold stripes. Her wings droop.', talk: '“Queen Bee is so kind to us,” says Bea. “We want to give her a cake. We have honey. But we need flour, an egg, and berries. Then it must bake!”', wants: ['cake'], done: 'You set the cake by the hive. The bees buzz out, all of them at once. Queen Bee comes out last. She is big and gold and wears a tiny crown. She sees the cake and hums with joy! The bees sing a song and hum. Queen Bee gives you a jar of her best honey. Pip licks his paws for an hour.', win: true, after: 'The bees eat cake.' },
  recipe: { name: 'recipe card', emoji: '📇', look: 'A card on the wall.', read: 'BEE CAKE. Flour, one egg, berries, and honey. Mix them in the bowl. Then say BAKE.', note: 'Bee cake: flour, an egg, berries, and honey. Then say BAKE.' },
  flour: { name: 'flour', emoji: '🌾', take: true, look: 'A small sack of soft white flour.', giveVerb: 'Put in' },
  bowl: { kind: 'friend', name: 'big bowl', emoji: '🥣', look: 'A big blue bowl. A jar of honey sits next to it. Bea left it there.', talk: 'The bowl is empty. What goes in it?', wants: ['flour', 'egg', 'berries2'], more: 'You stir it in. What more goes in?', done: 'You mix the flour, the egg, the berries, and the honey. Stir, stir, stir! The mix is thick and dark and sweet. You pour it in a pan.', gives: ['batter'], after: 'The bowl is empty and sticky.' },
  batter: { name: 'pan of mix', emoji: '🥘', take: true, look: 'A pan of dark mix. It must bake. Say BAKE.', magicWord: 'bake', magicText: 'You say BAKE. The pan gets warm, then hot. A sweet smell fills the house. The cake grows up, round and gold!', becomes: 'cake' },
  cake: { name: 'berry cake', emoji: '🎂', take: true, look: 'A round berry cake, gold on top, with honey that drips down the sides.' },
  hen: { kind: 'friend', name: 'red hen', emoji: '🐔', look: 'A plump red hen on a nest of straw.', talk: '“Cluck! An egg for Queen Bee?” says the hen. “Of course. The bees help my yard grow.”', ask: [{ q: 'for an egg', gives: ['egg'], a: 'The hen fluffs up and rolls an egg to you. It is brown and warm.' }] },
  egg: { name: 'egg', emoji: '🥚', take: true, look: 'A brown egg, still warm.', giveVerb: 'Crack in' },
  bush: { name: 'blueberry bush', emoji: '🫐', look: 'The bush is full of ripe berries. You pick a heap.', find: ['berries2'] },
  berries2: { name: 'blueberries', emoji: '🫐', take: true, look: 'A heap of fat blueberries.', giveVerb: 'Drop in' },
  bird: { kind: 'friend', name: 'bird', emoji: '🐦', look: 'A bird with a blue berry in her beak.', talk: '“Chirp! Leave some for me!” says the bird. You promise you will.' }
 } } },
/* ===================== Stage 5 ===================== */

{ shelf: { lv: 2, em: '🚢', c: '#24506a' }, story: {
 id: 'tugboat-barge', title: 'The Tugboat and the Barge', scene: 'sea',
 intro: 'Pip is in your pocket. You are visiting Captain Molly on her little red tugboat, the Puffin. Today the Puffin has a big job. A huge barge full of lumber is stuck on a sandbar in the harbor. Captain Molly needs a helper. “That is you!” says Pip.',
 start: 'wheelhouse',
 rooms: [
  { id: 'wheelhouse', name: 'The Wheelhouse', text: 'The wheelhouse is at the top of the tugboat. It has windows all around and a big wooden wheel. Captain Molly is steering. She has a yellow raincoat and a whistle on a string. Out the window, you can see the barge. It is tipped on the sandbar, and the tide is going out.', hint: 'Talk to Captain Molly. She will tell you what to do.', things: ['molly', 'horn2'], exits: [{ label: 'Climb down to the deck', to: 'deck2' }, { label: 'Go down to the engine room', to: 'engine' }] },
  { id: 'deck2', name: 'The Deck', text: 'The deck is wet and busy. Thick ropes are coiled in big piles. Rubber bumpers hang over the side. A seagull sits on the railing, watching you with one yellow eye.', hint: 'You need the tow line. Look in the rope locker.', things: ['locker2', 'gull3', 'bumpers'], exits: [{ label: 'Climb up to the wheelhouse', to: 'wheelhouse' }, { label: 'Walk to the back of the boat', to: 'stern' }] },
  { id: 'engine', name: 'The Engine Room', text: 'The engine room is hot and loud. A giant engine rumbles and shakes. Gauges with needles cover the wall. An old sailor named Gus is wiping his hands on a rag. He is the engineer.', hint: 'Talk to Gus. The engine needs to be ready to pull hard.', things: ['gus', 'gauges'], exits: [{ label: 'Climb up to the wheelhouse', to: 'wheelhouse' }] },
  { id: 'stern', name: 'The Stern', text: 'You are at the back of the tugboat. A big metal hook, called the tow hook, is bolted to the deck. Across the water, the barge is close now. A worker on the barge is waving his arms.', hint: 'Hook the tow line to the tow hook. Then throw the other end to the barge.', things: ['towhook', 'bargeman'], exits: [{ label: 'Walk back to the deck', to: 'deck2' }] }
 ],
 things: {
  molly: { kind: 'friend', name: 'Captain Molly', emoji: '👩‍✈️', look: 'Captain Molly has a kind face and strong hands. She has been a tugboat captain for twenty years.', talk: '“Here is the plan,” says Captain Molly. “First, get the tow line from the rope locker. Hook it to the tow hook at the stern. Throw the end to the barge. Then tell Gus to give me full power. Together, we will pull that barge free!”', wants: ['ready'], done: 'Captain Molly pushes the throttle. The engine roars! The tow line pulls tight. The Puffin strains and puffs. Slowly, slowly, the barge slides off the sandbar. It floats! The worker on the barge cheers. Captain Molly blows the horn three times. Toot, toot, toot! “Good work, deckhand,” she says. She gives you a captain’s cap to keep. Pip wears it like a tent.', win: true, after: 'The barge floats behind the Puffin.' },
  horn2: { name: 'horn', emoji: '📯', look: 'A shiny brass horn pull hangs from the ceiling. Captain Molly uses it to signal other boats.' },
  locker2: { name: 'rope locker', emoji: '🗄️', look: 'A big wooden box with a lid. Inside is a thick, heavy rope, coiled up neatly. It is the tow line.', find: ['towline'] },
  towline: { name: 'tow line', emoji: '🪢', take: true, look: 'A thick, strong rope, as thick as your arm. It is heavy, but you can drag it.', useOn: { towhook: { text: 'You drag the tow line to the stern and loop it over the tow hook. You pull it tight. Now the other end must go to the barge.', becomes: 'hooked', self: 'gone', find: ['lineend'] } } },
  gull3: { kind: 'friend', name: 'seagull', emoji: '🐦', look: 'A big gray and white seagull. He is very interested in your pockets.', talk: '“Squawk!” says the gull. He seems to say: the tide is going out, so hurry!' },
  bumpers: { name: 'bumpers', emoji: '⚪', look: 'Big rubber bumpers hang over the side. They keep the tugboat from scraping when it pushes other boats.' },
  gus: { kind: 'friend', name: 'Gus', emoji: '👨‍🔧', look: 'Gus has a gray beard and oil on his cheek. He winks at you.', talk: '“The engine is warm and ready,” says Gus. “When the tow line is fast, tell me, and I will give her full power. Just say the word: PULL.”', ask: [{ q: 'what the word is', a: '“The word is PULL,” says Gus. “Say it at the tow hook when the line is ready, and I will hear you over the speaker.”', note: 'When the tow line is ready, say PULL at the tow hook.' }] },
  gauges: { name: 'gauges', emoji: '⏲️', look: 'Round dials with needles that wobble. One says OIL. One says HEAT. One says SPEED. Gus watches them all.' },
  towhook: { name: 'tow hook', emoji: '⚓', look: 'A big curved metal hook, bolted to the deck. It is strong enough to pull a ship.' },
  hooked: { name: 'hooked tow line', emoji: '🪢', look: 'The tow line is on the hook. Now throw the other end to the barge worker.' },
  bargeman: { kind: 'friend', name: 'barge worker', emoji: '👷', look: 'A worker in an orange vest, standing on the barge. He is waving his arms.', talk: '“Throw me the line!” he shouts.', wants: ['lineend'], done: 'He catches the line and ties it tight to the barge. He gives you a thumbs up. “Ready!” he shouts.', gives: ['linetied'], after: 'The barge is tied to the Puffin.' },
  lineend: { name: 'end of the tow line', emoji: '🪢', take: true, look: 'The loose end of the tow line. Throw it to the barge!', giveVerb: 'Throw' },
  linetied: { name: 'tied line', emoji: '🔗', take: true, look: 'The tow line is tied to the barge. Now tell Gus to PULL.', magicWord: 'pull', magicText: 'You shout PULL! Down below, Gus hears you on the speaker. The engine rumbles louder and louder. The tugboat is ready!', becomes: 'ready' },
  ready: { name: 'full power', emoji: '⚡', take: true, look: 'The engine is roaring. Go and tell Captain Molly!', giveVerb: 'Tell' }
 } } },

{ shelf: { lv: 2, em: '🧺', c: '#8a4a3a' }, story: {
 id: 'robin-basket', title: 'The Robin’s Basket', scene: 'farm',
 intro: 'Pip is in your pocket. A robin has built her nest in Grandma’s old berry basket, hanging on the porch. But the wind blew the basket down! The three blue eggs are safe, but the robin is worried. You must hang the basket back up before the eggs get cold.',
 start: 'porch2',
 rooms: [
  { id: 'porch2', name: 'The Porch', text: 'You are on Grandma’s front porch. The berry basket is on the floor, tipped over. The nest is still inside, and the three blue eggs are still in the nest. The robin is sitting on the railing. She is chirping and chirping. The hook where the basket hung is empty.', hint: 'Talk to the robin. Look at the basket and the hook.', things: ['robin', 'basket', 'hook'], exits: [{ label: 'Go into the kitchen', to: 'kitchen3' }, { label: 'Go to the barn', to: 'barn2' }, { label: 'Go to the garden', to: 'garden4' }] },
  { id: 'kitchen3', name: 'The Kitchen', text: 'Grandma is in the kitchen, rolling out biscuits. The window is open, and you can hear the robin chirping. A ball of string sits in a basket by the door.', hint: 'Talk to Grandma.', things: ['grandma3', 'stringball'], exits: [{ label: 'Go back to the porch', to: 'porch2' }] },
  { id: 'barn2', name: 'The Barn', text: 'The barn is big and dusty. Old tools hang on the walls. In the corner is a stepladder. A barn cat is sleeping on a hay bale.', hint: 'Take the stepladder. Be quiet near the cat.', things: ['stepladder', 'barncat'], exits: [{ label: 'Go back to the porch', to: 'porch2' }] },
  { id: 'garden4', name: 'The Garden', text: 'The garden has rows of beans and a scarecrow. The ground is soft from the rain. Grass and twigs blew everywhere in the wind. A worm wriggles in the dirt.', hint: 'The robin might like a snack. Look at the soft dirt.', things: ['dirt', 'twigs'], exits: [{ label: 'Go back to the porch', to: 'porch2' }] }
 ],
 things: {
  robin: { kind: 'friend', name: 'robin', emoji: '🐦', look: 'The robin has an orange chest and a yellow beak. She keeps looking at her eggs.', talk: '“Cheer-up, cheer-up!” sings the robin. But she does not look cheerful. She flutters to the basket, then back to the railing. She needs her nest up high again, safe from cats.', wants: ['hung', 'worm'], more: 'The robin chirps. She still needs something.', done: 'The robin flies to the basket. She looks at her eggs. She eats the worm. Then she settles down on the nest and fluffs her feathers. She is happy! Grandma comes out with a plate of biscuits. “Well done,” she says. A week later, three tiny baby robins hatch. They open their beaks wide and peep. Pip names them Ruby, Rosie, and Roy.', win: true, after: 'The robin is sitting on her eggs.' },
  basket: { name: 'berry basket', emoji: '🧺', look: 'An old woven basket with a handle. The nest is still inside, made of grass and mud. The handle is broken on one side.' },
  hook: { name: 'hook', emoji: '🪝', look: 'A hook in the porch ceiling. It is very high up. You cannot reach it from the floor.' },
  grandma3: { kind: 'friend', name: 'Grandma', emoji: '👵', look: 'Grandma has flour on her apron and her glasses on her head.', talk: '“That poor robin,” says Grandma. “The basket handle broke. Tie it up with my string. Use the stepladder from the barn to reach the hook. And be gentle with those eggs!”' },
  stringball: { name: 'ball of string', emoji: '🧶', take: true, look: 'A ball of strong garden string. It is long enough to tie the basket.', useOn: { basket: { text: 'You tie the string to the broken handle. You make a strong double knot. Now the basket has a loop to hang it by.', becomes: 'basket_tied' } } },
  basket_tied: { name: 'tied basket', emoji: '🧺', look: 'The basket has a new string loop. It is ready to hang. But the hook is high!' },
  stepladder: { name: 'stepladder', emoji: '🪜', take: true, look: 'A wooden stepladder. It is just tall enough to reach the porch hook.', useOn: { basket_tied: { text: 'You set up the stepladder. You carry the basket up, one step at a time, very carefully. You hang the string loop on the hook. The basket sways gently, high and safe.', becomes: 'basket_up', find: ['hung'] } } },
  basket_up: { name: 'hanging basket', emoji: '🧺', look: 'The basket hangs high on its hook. The eggs are safe inside.' },
  hung: { name: 'the basket is up', emoji: '✅', take: true, look: 'The basket is back up on the hook. Show the robin!', giveVerb: 'Show' },
  barncat: { kind: 'friend', name: 'barn cat', emoji: '🐈', look: 'A big orange cat, sleeping on the hay. One eye opens. That cat would love to find a nest!', talk: 'The cat yawns and stretches. You tiptoe away. The nest needs to be up high, where cats cannot reach.' },
  dirt: { name: 'soft dirt', emoji: '🟫', look: 'The dirt is soft and wet. A fat pink worm wriggles out. You pick it up gently.', find: ['worm'] },
  worm: { name: 'worm', emoji: '🪱', take: true, look: 'A fat pink worm. Robins love worms.', giveVerb: 'Give' },
  twigs: { name: 'twigs', emoji: '🌿', look: 'Twigs and grass blew all over the garden in the storm. The robin used things like this to build her nest. She worked for days.' }
 } } }

]);
