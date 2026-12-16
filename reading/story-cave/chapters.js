/* Story Cave chapter adventures: longer stories where you choose your path and fill a backpack.
   Brought over from the MindGarden Story Quest adventures. */
window.SC_CHAPTERS = [
{
"id": "ch-secret-of-the-low-tide",
"title": "Secret of the Low Tide",
"em": "🌊",
"c": "#1d6e7a",
"scene": "sea",
"ages": "6-9",
"about": "Explore 9 rocky cove pools, read naturalist field sketches, and gather the Tide Chart, Glass Loupe, and Sea-Star Sketch to document a hidden octopus den.",
"start": "cobble-beach",
"items": [
"Rubber Boots"
],
"flags": [],
"win": "Giant Pacific Octopus spotted! You documented its cozy pebble den cleanly without disturbing a single shell.",
"hint": "Pick up the Tide Chart at the Beach Boardwalk, find the Glass Loupe by the Barnacle Arch, and collect the Sea-Star Sketch at the Kelp Pool before exploring the Basalt Ledge.",
"nodes": {
"cobble-beach": {
"title": "Low Tide at Agate Cove",
"text": "The ocean has pulled far back for the lowest tide of the summer! Sparkling tidepools shimmer among smooth dark rocks.\n\nA wooden marine-reserve sign says: \"Tread softly on bare rock, never pull creatures off their stones, and check the Boardwalk Kiosk for today's Tide Chart!\"",
"choices": [
{
"label": "Walk over to the Beach Boardwalk Kiosk",
"to": "beach-boardwalk"
},
{
"label": "Step carefully toward the Barnacle Arch",
"to": "barnacle-arch"
},
{
"label": "Head straight out to the deep Basalt Ledge",
"to": "basalt-ledge"
}
]
},
"beach-boardwalk": {
"title": "The Marine Reserve Boardwalk",
"text": "A friendly park naturalist pinned today's laminated Tide Chart to the rail. It shows the lowest water window lasts until 11:30 AM.\n\nA colorful drawing underneath notes: \"Look for a shy cove octopus hiding beneath the shaded Basalt Ledge — its den always has neat piles of empty clam shells outside the door!\"",
"choices": [
{
"label": "Slip the Tide Chart into your pocket and walk to the Kelp Pool",
"to": "kelp-pool",
"gives": "Tide Chart"
},
{
"label": "Step back onto Cobble Beach",
"to": "cobble-beach"
}
]
},
"barnacle-arch": {
"title": "Under the Barnacle Arch",
"text": "Emerald sea anemones bloom like flowers in the cool shadow of a stone arch. Hanging on a driftwood hook is a waterproof Glass Loupe left for junior tidepool explorers.\n\nA painted seashell tag reads: \"Peer gently into shaded rock crevices without touching!\"",
"choices": [
{
"label": "Borrow the Glass Loupe and hop over to the Kelp Pool",
"to": "kelp-pool",
"gives": "Glass Loupe"
},
{
"label": "Head back to Cobble Beach",
"to": "cobble-beach"
}
]
},
"kelp-pool": {
"title": "The Golden Kelp Pool",
"text": "Tiny hermit crabs scuttle along the sandy bottom of a clear pool ringed with purple ochre sea stars. Tucked under a dry pebble on the rim is a laminated Sea-Star Sketch card showing how to tell a real octopus shell-garden from ordinary driftwood.",
"choices": [
{
"label": "Take the Sea-Star Sketch card and walk out to the Basalt Ledge",
"to": "basalt-ledge",
"gives": "Sea-Star Sketch"
},
{
"label": "Check the Beach Boardwalk first",
"to": "beach-boardwalk"
},
{
"label": "Explore the Barnacle Arch",
"to": "barnacle-arch"
}
]
},
"basalt-ledge": {
"title": "The Deep Basalt Ledge",
"text": "Cool ocean mist drifts across the dark basalt reef. Ahead lies a deep shaded overhang where a pile of shiny white clam shells sits neatly arranged — and to the left lies a slippery patch of wet bull kelp.",
"choices": [
{
"label": "Check your Tide Chart to make sure the water stays safely low by the overhang",
"to": "shell-garden",
"needs": "Tide Chart",
"locked": "Check the Tide Chart at the Beach Boardwalk first so you know it is safe to step onto the outer ledge."
},
{
"label": "Step across the slippery wet bull kelp shortcut",
"to": "slippery-kelp"
},
{
"label": "Head back to Cobble Beach for more clues",
"to": "cobble-beach"
}
]
},
"slippery-kelp": {
"title": "Whoa — Slippery Seaweed!",
"text": "Your rubber boots slide gently on the wet kelp — good thing you caught your balance on a dry boulder! Remember the reserve sign: always tread on bare rock and check your Tide Chart.\n\nStep back and take the safe dry rock ledge.",
"end": "retry"
},
"shell-garden": {
"title": "The Clam-Shell Garden",
"text": "Your Tide Chart confirms you have plenty of safe low-tide time! Kneeling quietly beside the clear overhang pool, you see neat rows of empty white clam shells right outside a dark rock pocket.",
"choices": [
{
"label": "Match the shell pattern against your Sea-Star Sketch card",
"to": "octopus-peek",
"needs": "Sea-Star Sketch",
"locked": "You need the Sea-Star Sketch from the Kelp Pool to recognize an octopus shell-garden."
},
{
"label": "Walk back to the Kelp Pool for the sketch card",
"to": "kelp-pool"
}
]
},
"octopus-peek": {
"title": "A Curious Blink in the Shadows",
"text": "It matches the sketch card exactly! Just inside the shaded rock pocket, two clever amber eyes blink calmly back at you, and a rust-red arm curls softly around a smooth pebble.",
"choices": [
{
"label": "Observe the octopus's color-changing skin through your Glass Loupe",
"to": "octopus-documented",
"needs": "Glass Loupe",
"locked": "You need the Glass Loupe from the Barnacle Arch to see the tiny color-changing patterns up close."
},
{
"label": "Step back to the Barnacle Arch to borrow the Glass Loupe",
"to": "barnacle-arch"
}
]
},
"octopus-documented": {
"title": "Secret of the Low Tide!",
"text": "Through your Glass Loupe, you watch the young Pacific octopus ripple from rusty red to speckled gray to match the pebbles around its home! You whisper a quiet thank-you, step gently back off the basalt ledge, and return your borrowed tools to the boardwalk with a wonderful story to share.",
"end": "win"
}
}
},
{
"id": "ch-library-secret-atlas",
"title": "The Missing Library Atlas",
"em": "🗺️",
"c": "#5f3a96",
"scene": "book",
"ages": "6-9",
"about": "Explore 9 quiet library alcoves, read card-catalog clues, and gather the Brass Bookmark, Magnifier, and Shelf Key to locate a misplaced star atlas.",
"start": "reading-hall",
"items": [
"Library Card"
],
"flags": [],
"win": "Star Atlas found! You returned the glittering constellation volume safely to the Astronomy Reading Table.",
"hint": "Find the Brass Bookmark at the Card Catalog, pick up the Magnifier in the Map Alcove, and borrow the Shelf Key at the Librarian's Desk before opening the Star Gallery Cabinet.",
"nodes": {
"reading-hall": {
"title": "Sunlight in the Grand Reading Hall",
"text": "Warm afternoon light streams across oak tables and tall bookshelves. Tonight is the library's Stargazing Story Hour, but the big golden Star Atlas is missing from its stand!\n\nA neat note from Ms. Juniper says: \"Check the Card Catalog drawers, peek in the Map Alcove, and visit my Desk if you need to unlock the upper Star Gallery.\"",
"choices": [
{
"label": "Walk over to the wooden Card Catalog",
"to": "card-catalog"
},
{
"label": "Step into the sunny Map Alcove",
"to": "map-alcove"
},
{
"label": "Climb the quiet spiral stairs to the Star Gallery",
"to": "star-gallery"
}
]
},
"card-catalog": {
"title": "The Wooden Card Catalog",
"text": "You slide open Drawer S–T and find a crisp card for *Atlas of the Night Sky (Call #523.8)*. Tucked right behind it is a shiny Brass Bookmark stamped with the numbers **523.8**.\n\nA tiny pencil note reads: \"Keep the Brass Bookmark handy — the Star Gallery holds three cabinets, and only Cabinet 523.8 holds astronomy books!\"",
"choices": [
{
"label": "Take the Brass Bookmark and visit the Librarian's Desk",
"to": "librarian-desk",
"gives": "Brass Bookmark"
},
{
"label": "Walk back to the Grand Reading Hall",
"to": "reading-hall"
}
]
},
"map-alcove": {
"title": "The Spinning Globe & Map Alcove",
"text": "Brass globes and rolled mountain maps fill this quiet corner. Resting beside a celestial globe is a wooden-handled Magnifier.\n\nA friendly card says: \"Great for reading tiny silver call numbers printed on dark book spines!\"",
"choices": [
{
"label": "Borrow the Magnifier and stop by the Librarian's Desk",
"to": "librarian-desk",
"gives": "Magnifier"
},
{
"label": "Return to the Grand Reading Hall",
"to": "reading-hall"
}
]
},
"librarian-desk": {
"title": "Ms. Juniper's Circulation Desk",
"text": "Ms. Juniper smiles over her teacup and hands you a brass Shelf Key tied with a purple tassel.\n\n\"That opens the glass cabinets upstairs in the Star Gallery,\" she whispers. \"Remember to check the exact call number before opening a case!\"",
"choices": [
{
"label": "Take the Shelf Key and climb up to the Star Gallery",
"to": "star-gallery",
"gives": "Shelf Key"
},
{
"label": "Check the Card Catalog first",
"to": "card-catalog"
},
{
"label": "Peek into the Map Alcove",
"to": "map-alcove"
}
]
},
"star-gallery": {
"title": "The Quiet Star Gallery",
"text": "Three tall glass bookcases gleam under a round skylight: Cabinet 500 (Rocks), Cabinet 523.8 (Stars), and Cabinet 580 (Trees). A small brass keyhole shines on each oak door.",
"choices": [
{
"label": "Match Call #523.8 on your Brass Bookmark and choose Cabinet 523.8",
"to": "cabinet-523",
"needs": "Brass Bookmark",
"locked": "Check the Card Catalog for the Brass Bookmark so you know the exact call number."
},
{
"label": "Guess and peek inside Cabinet 500 (Rocks)",
"to": "rock-shelf-detour"
},
{
"label": "Head back downstairs to gather more clues",
"to": "reading-hall"
}
]
},
"rock-shelf-detour": {
"title": "Full of Sparkling Geodes!",
"text": "Cabinet 500 is filled with heavy picture books about volcanoes and quartz crystals — fascinating, but no Star Atlas here!\n\nStep back calmly and check the call number from the Card Catalog.",
"end": "retry"
},
"cabinet-523": {
"title": "Cabinet 523.8 — Astronomy",
"text": "Right behind the glass door sits a row of midnight-blue star volumes! You just need to unlock the brass latch carefully.",
"choices": [
{
"label": "Unlock the glass door with your Shelf Key",
"to": "inspect-spines",
"needs": "Shelf Key",
"locked": "Borrow the Shelf Key from Ms. Juniper's Circulation Desk first."
},
{
"label": "Go downstairs to the Librarian's Desk for the Shelf Key",
"to": "librarian-desk"
}
]
},
"inspect-spines": {
"title": "Midnight-Blue Book Spines",
"text": "The glass door swings open softly. Six nearly identical navy-blue astronomy volumes stand shoulder to shoulder, each printed with tiny silver lettering along the spine!",
"choices": [
{
"label": "Read the tiny silver titles with your Magnifier to spot the Star Atlas",
"to": "atlas-found",
"needs": "Magnifier",
"locked": "Borrow the Magnifier from the Map Alcove to read the tiny silver lettering."
},
{
"label": "Go downstairs to the Map Alcove for the Magnifier",
"to": "map-alcove"
}
]
},
"atlas-found": {
"title": "The Golden Star Atlas!",
"text": "Through the Magnifier, one silver spine shines clearly: *Atlas of the Night Sky — 523.8*! You carry the treasured book gently downstairs to the Astronomy Table just in time for Stargazing Story Hour.",
"end": "win"
}
}
},
{
"id": "ch-fossil-creek-trail",
"title": "Fossil Creek Discovery",
"em": "🐚",
"c": "#7a4a12",
"scene": "cave",
"ages": "6-9",
"about": "Explore 9 sunlit canyon scenes, read rock-layer trail markers, and gather the Field Notebook, Hand Lens, and Creek Map to locate a hidden ammonite bed.",
"start": "canyon-gate",
"items": [
"Sun Hat"
],
"flags": [],
"win": "Spiral ammonite fossils discovered! You sketched them neatly in your Field Notebook and left the rock bed untouched for future hikers.",
"hint": "Pick up the Field Notebook at the Trail Shelter, find the Hand Lens by the Sandstone Arch, and borrow the Creek Map at the Pebble Bend before exploring the Shale Cliff.",
"nodes": {
"canyon-gate": {
"title": "Morning at Fossil Creek",
"text": "Warm morning sun lights up the striped walls of Fossil Creek Canyon. Millions of years ago, this whole valley was the floor of an ancient shallow sea!\n\nA carved trail sign points to the Wooden Trail Shelter, the Sandstone Arch, and the steep path leading up to Gray Shale Cliff.",
"choices": [
{
"label": "Check the Wooden Trail Shelter",
"to": "trail-shelter"
},
{
"label": "Walk under the Sandstone Arch",
"to": "sandstone-arch"
},
{
"label": "Hike straight to Gray Shale Cliff",
"to": "shale-cliff"
}
]
},
"trail-shelter": {
"title": "The Junior Ranger Shelter",
"text": "Inside the shady shelter sits a wooden box labeled \"Loaner Field Notebooks — Draw what you find, leave every fossil in the rock!\"\n\nA geology poster explains: \"Ammonites look like coiled snail shells. Look for them in the cool GRAY SHALE layer, never in loose red gravel.\"",
"choices": [
{
"label": "Tuck a Field Notebook into your backpack and walk to Pebble Bend",
"to": "pebble-bend",
"gives": "Field Notebook"
},
{
"label": "Return to the Canyon Trailhead",
"to": "canyon-gate"
}
]
},
"sandstone-arch": {
"title": "Beneath the Sandstone Arch",
"text": "Golden wind-carved sandstone curves overhead like a giant bridge. On a smooth ledge beside a painted rock lizard rests a magnifying Hand Lens on a bright orange lanyard.\n\nA little card says: \"Great for spotting tiny shell ridges in gray shale!\"",
"choices": [
{
"label": "Slip the Hand Lens over your shoulder and walk down to Pebble Bend",
"to": "pebble-bend",
"gives": "Hand Lens"
},
{
"label": "Head back to the Canyon Trailhead",
"to": "canyon-gate"
}
]
},
"pebble-bend": {
"title": "The Sparkling Pebble Bend",
"text": "Cool creek water gurgles past smooth skipping stones. Tucked inside a waterproof tube on the creek milepost is a laminated Creek Map showing where the ancient sea-floor shale meets the stream.",
"choices": [
{
"label": "Take the Creek Map and follow the bend to Gray Shale Cliff",
"to": "shale-cliff",
"gives": "Creek Map"
},
{
"label": "Visit the Junior Ranger Shelter",
"to": "trail-shelter"
},
{
"label": "Walk up to the Sandstone Arch",
"to": "sandstone-arch"
}
]
},
"shale-cliff": {
"title": "Gray Shale Cliff",
"text": "Smooth layers of cool gray shale rise beside the creek, while a wide bank of loose red gravel slopes off to the right.\n\nSomewhere along this cliffside lies the famous spiral ammonite bed!",
"choices": [
{
"label": "Use the Creek Map to locate the sheltered gray shale ledge",
"to": "shale-ledge",
"needs": "Creek Map",
"locked": "You need the Creek Map from Pebble Bend to find the right ledge safely."
},
{
"label": "Search through the loose red gravel bank instead",
"to": "red-gravel-detour"
},
{
"label": "Walk back to the Canyon Trailhead for more tools",
"to": "canyon-gate"
}
]
},
"red-gravel-detour": {
"title": "Just Rolling Pebbles!",
"text": "The loose red gravel only holds tumbled river pebbles — remember the shelter poster said ancient ammonites rest in the GRAY SHALE layer!\n\nStep back and follow the clues to the shale ledge.",
"end": "retry"
},
"shale-ledge": {
"title": "The Hidden Shale Ledge",
"text": "Following the Creek Map leads you right to a shaded, flat ledge of smooth gray stone. Faint curved lines peek out from the dusty rock surface — they could be ammonite spirals!",
"choices": [
{
"label": "Inspect the faint spirals up close with your Hand Lens",
"to": "ammonite-bed",
"needs": "Hand Lens",
"locked": "You need the Hand Lens from the Sandstone Arch to see the tiny fossil ridges clearly."
},
{
"label": "Head back to the Sandstone Arch to look for a magnifying lens",
"to": "sandstone-arch"
}
]
},
"ammonite-bed": {
"title": "Spirals in the Stone!",
"text": "Through your Hand Lens, the rock comes alive! Five crisp, coiled ammonite shells gleam inside the gray shale, complete with delicate ribbed chambers from an ocean 150 million years ago.\n\nJust one last step to record your discovery like a true scientist!",
"choices": [
{
"label": "Sketch the spiral ammonites in your Field Notebook and leave them undisturbed",
"to": "canyon-victory",
"needs": "Field Notebook",
"locked": "You need the Field Notebook from the Trail Shelter to record your scientific sketch."
},
{
"label": "Walk back to the Trail Shelter to grab a Field Notebook",
"to": "trail-shelter"
}
]
},
"canyon-victory": {
"title": "Junior Paleontologist!",
"text": "You carefully sketch the five coiled ammonites, label the gray shale layer, and note the exact bend on your Creek Map. Leaving the fossils safely in the canyon wall means every explorer who visits tomorrow can marvel at them too!",
"end": "win"
}
}
},
{
"id": "ch-cedar-woods-lantern",
"title": "Lantern in the Cedar Woods",
"em": "🏮",
"c": "#3f6b28",
"scene": "book",
"ages": "6-9",
"about": "A cozy Pacific Northwest forest adventure where a young explorer reads trail signs and gathers 3 key clues (Cedar Map, Brass Compass, Owl Whistle) across 9 connected scenes to guide the camp lantern home.",
"start": "trailhead",
"items": [
"Warm Lantern"
],
"flags": [],
"win": "Welcome back to Cedar Camp! Your careful reading and forest clues lit the whole path home.",
"hint": "Visit the Ranger Kiosk for the Cedar Map, check the Mossy Bridge for the Brass Compass, and look inside the Hollow Stump for the Owl Whistle before crossing Whispering Ridge.",
"nodes": {
"trailhead": {
"title": "Twilight at the Trailhead",
"text": "Golden twilight settles over the tall Pacific cedars. You hold your Warm Lantern as cool mist drifts through the ferns.\n\nA carved wooden signpost points three ways: North to the Ranger Kiosk, East toward the Mossy Creek Bridge, and straight up the misty path to Whispering Ridge where Cedar Camp waits.",
"choices": [
{
"label": "Walk north to the Ranger Kiosk",
"to": "ranger-kiosk"
},
{
"label": "Follow the creek east to the Mossy Bridge",
"to": "mossy-bridge"
},
{
"label": "Climb straight toward Whispering Ridge",
"to": "whispering-ridge"
}
]
},
"ranger-kiosk": {
"title": "The Timber Ranger Kiosk",
"text": "Under a dry cedar roof, a tidy notice board holds a folded trail map pinned beneath a glass jar.\n\nA friendly note reads: \"Evening explorers! The camp lantern hook sits past Whispering Ridge. Always check which direction is NORTH before taking the ridge fork, and listen for the Great Horned Owl near the hollow stump.\"",
"choices": [
{
"label": "Fold the Cedar Map into your backpack",
"to": "hollow-stump",
"gives": "Cedar Map"
},
{
"label": "Return to the Trailhead signpost",
"to": "trailhead"
}
]
},
"mossy-bridge": {
"title": "The Mossy Creek Bridge",
"text": "Clear water tumbles over smooth river stones beneath a sturdy log footbridge. Resting on the wooden railing is a gleaming Brass Compass tied with a blue ribbon.\n\nA tag on the ribbon says: \"Found near the east fork — keeps walkers heading true north through the fog!\"",
"choices": [
{
"label": "Slip the Brass Compass into your backpack and follow the fern trail",
"to": "hollow-stump",
"gives": "Brass Compass"
},
{
"label": "Head back west to the Trailhead",
"to": "trailhead"
}
]
},
"hollow-stump": {
"title": "The Old Hollow Cedar Stump",
"text": "A wide mossy stump sits in a quiet clearing ringed with sword ferns. Inside a dry cubbyhole rests a small wooden Owl Whistle carved like a feather.\n\nPainted inside the cubby are two musical notes and the words: \"One soft hoot calls Barnaby the camp owl to guide you across the foggy ridge.\"",
"choices": [
{
"label": "Take the Owl Whistle and hike up toward Whispering Ridge",
"to": "whispering-ridge",
"gives": "Owl Whistle"
},
{
"label": "Check the Ranger Kiosk first",
"to": "ranger-kiosk"
},
{
"label": "Walk down to the Mossy Creek Bridge",
"to": "mossy-bridge"
}
]
},
"whispering-ridge": {
"title": "Fog on Whispering Ridge",
"text": "Soft silver fog curls between the branches on Whispering Ridge. Two narrow footpaths split apart into the mist — one curves north toward the camp bell, and the other loops down into Blackberry Hollow.\n\nYour lantern lights only a few steps ahead. Careful clues will tell you which path leads safely home.",
"choices": [
{
"label": "Check your Cedar Map and Brass Compass to line up the North path",
"to": "owl-overlook",
"needs": "Brass Compass",
"sets": "aligned_north",
"locked": "You need the Brass Compass from the Mossy Bridge to tell which fork points north."
},
{
"label": "Guess and walk down the lower path without checking",
"to": "blackberry-loop"
},
{
"label": "Head back down to the Trailhead to gather more clues",
"to": "trailhead"
}
]
},
"blackberry-loop": {
"title": "Tangled in Blackberry Hollow",
"text": "The lower path winds into a sleepy patch of thorny blackberry brambles and dead-ends at a mossy boulder. No campfires twinkle here — just crickets singing in the grass!\n\nGood thing you have plenty of lantern light to step back and check your clues.",
"end": "retry"
},
"owl-overlook": {
"title": "The Owl's Pine Overlook",
"text": "Heading true north brings you out onto a quiet pine overlook. Across a shallow foggy gully, you hear the distant crackle of Cedar Camp's hearth — but the final stepping-stone crossing is hidden in swirling mist.\n\nHigh in a Douglas fir, a pair of bright golden owl eyes blinks down at you.",
"choices": [
{
"label": "Trace the stepping-stone path on your Cedar Map",
"to": "lantern-gate",
"needs": "Cedar Map",
"sets": "mapped_stones",
"locked": "You need the Cedar Map from the Ranger Kiosk to see where the stepping stones cross."
},
{
"label": "Walk back down to gather missing clues",
"to": "trailhead"
}
]
},
"lantern-gate": {
"title": "The Mist-Covered Stepping Stones",
"text": "With the Cedar Map in hand, you spot the flat river stones leading toward camp. Only one last drift of fog hides the wooden gatepost.\n\nBarnaby the camp owl tilts his head, waiting for a familiar signal to swoop ahead and perch right above the camp lantern hook.",
"choices": [
{
"label": "Give one gentle hoot on the Owl Whistle",
"to": "camp-home",
"needs": "Owl Whistle",
"locked": "You need the Owl Whistle from the Hollow Stump to signal Barnaby the camp owl."
},
{
"label": "Return to the Hollow Stump to look for a signal",
"to": "hollow-stump"
}
]
},
"camp-home": {
"title": "Home at Cedar Camp",
"text": "Your gentle whistle echoes softly through the pines. Barnaby glides silently across the mist and lands right atop the wooden camp gatepost, hooting a cheerful welcome.\n\nYou cross the stepping stones, hang your Warm Lantern on its iron hook, and step into the cozy glow of Cedar Camp with mugs of warm cider waiting!",
"end": "win"
}
}
},
{
"id": "ch-old-windmill-gears",
"title": "The Old Windmill Gears",
"em": "🌾",
"c": "#a0602e",
"scene": "farm",
"ages": "7-10",
"about": "Explore 9 timber mill rooms, read the miller's journal entries, and collect the Oak Wedge, Sail Rope, and Wind Vane Chart to restart the millstones safely.",
"start": "mill-courtyard",
"items": [
"Flour Sack"
],
"flags": [],
"win": "Whoosh! The great canvas sails turn smoothly in the autumn breeze and fresh golden flour pours from the millstones!",
"hint": "Find the Wind Vane Chart in the Miller's Office, pick up the Oak Wedge on the Stone Floor, and collect the Sail Rope in the Grain Loft before releasing the Brake Wheel in the Cap Room.",
"nodes": {
"mill-courtyard": {
"title": "Breeze at Meadow Windmill",
"text": "A steady autumn breeze ripples across the wheat fields around old Meadow Windmill, yet its tall wooden sails stand completely still!\n\nA chalk note on the timber door says: \"Harvest grain is waiting! Check my Office Journal first so you know how to brace the gears and tie the sails safely before climbing to the Cap Room.\"",
"choices": [
{
"label": "Step into the Miller's Office",
"to": "millers-office"
},
{
"label": "Walk onto the Millstone Floor",
"to": "stone-floor"
},
{
"label": "Climb the ladder straight up to the Cap Room",
"to": "cap-room"
}
]
},
"millers-office": {
"title": "The Miller's Journal Desk",
"text": "On the pine desk lies a neat Wind Vane Chart showing how to angle the windmill cap into a WEST wind.\n\nA bold reminder in the miller's journal says: \"Always wedge the main crown gear with the Oak Wedge from the Stone Floor and lash the loose jib with Sail Rope from the Grain Loft before pulling the Brake Wheel!\"",
"choices": [
{
"label": "Fold the Wind Vane Chart into your backpack and visit the Stone Floor",
"to": "stone-floor",
"gives": "Wind Vane Chart"
},
{
"label": "Step back outside to the Courtyard",
"to": "mill-courtyard"
}
]
},
"stone-floor": {
"title": "The Granary & Stone Floor",
"text": "Two huge round granite millstones rest quietly beneath a wooden grain hopper. Sitting on the carpenter's bench is a smooth, hand-carved Oak Wedge labeled \"Crown Gear Brace\".\n\nA wooden stair climbs upward into the sunlit Grain Loft.",
"choices": [
{
"label": "Take the Oak Wedge and climb up to the Grain Loft",
"to": "grain-loft",
"gives": "Oak Wedge"
},
{
"label": "Visit the Miller's Office first",
"to": "millers-office"
},
{
"label": "Return to the Courtyard",
"to": "mill-courtyard"
}
]
},
"grain-loft": {
"title": "The High Grain Loft",
"text": "Golden sacks of harvested wheat line the beams, smelling warm and nutty. Hanging neatly on a wooden peg beside the shuttered window is a coil of braided hemp Sail Rope.\n\nA small ladder leads right up into the domed Cap Room at the top of the mill.",
"choices": [
{
"label": "Coil the Sail Rope over your shoulder and climb into the Cap Room",
"to": "cap-room",
"gives": "Sail Rope"
},
{
"label": "Go back down to the Stone Floor",
"to": "stone-floor"
}
]
},
"cap-room": {
"title": "Inside the Windmill Cap Room",
"text": "Massive wooden cogwheels fill the round timber cap right behind the giant sails. Through the round window, the weathervane points steadily WEST.\n\nThe heavy wooden Brake Wheel waits beside the main shaft.",
"choices": [
{
"label": "Use the Wind Vane Chart to angle the windmill cap into the west breeze",
"to": "cap-aligned",
"needs": "Wind Vane Chart",
"locked": "You need the Wind Vane Chart from the Miller's Office to angle the cap properly."
},
{
"label": "Pull the Brake Wheel right away without checking the gears",
"to": "rattling-sails"
},
{
"label": "Climb back down to gather missing tools",
"to": "mill-courtyard"
}
]
},
"rattling-sails": {
"title": "Rattling Timber Gears!",
"text": "The wooden teeth clatter loudly and the loose sail flaps in the wind — good thing you pulled the brake right back on! Remember the miller's journal said to angle the cap, brace the crown gear, and tie the sails first.\n\nStep back and follow the checklist calmly.",
"end": "retry"
},
"cap-aligned": {
"title": "Sails Facing the West Breeze",
"text": "With the Wind Vane Chart as your guide, the windmill cap turns smoothly until the sails face square into the autumn breeze. Now the wooden crown gear needs its brace tightened.",
"choices": [
{
"label": "Tap the Oak Wedge snugly into the crown gear brace",
"to": "gears-braced",
"needs": "Oak Wedge",
"locked": "You need the Oak Wedge from the Stone Floor to brace the crown gear."
},
{
"label": "Climb down to the Stone Floor to fetch the Oak Wedge",
"to": "stone-floor"
}
]
},
"gears-braced": {
"title": "Crown Gear Locked Tight",
"text": "The Oak Wedge seats tightly with a solid thump — zero rattle in the cogwheels! Only the outer canvas sail needs to be lashed before releasing the brake.",
"choices": [
{
"label": "Tie the canvas jib with the Sail Rope and gently release the Brake Wheel",
"to": "mill-running",
"needs": "Sail Rope",
"locked": "You need the Sail Rope from the Grain Loft to lash the canvas sail safely."
},
{
"label": "Climb down to the Grain Loft for the Sail Rope",
"to": "grain-loft"
}
]
},
"mill-running": {
"title": "The Millstones Sing!",
"text": "The canvas sails catch the west wind and sweep in a graceful, steady circle! Below on the Stone Floor, the granite millstones hum warmly as soft golden flour fills the waiting sacks.\n\nThe village baker waves from the courtyard below — fresh autumn bread is on the way!",
"end": "win"
}
}
},
{
"id": "ch-clockmakers-workshop",
"title": "The Clockmaker's Workshop",
"em": "⚙️",
"c": "#8a6a00",
"scene": "book",
"ages": "7-10",
"about": "Explore 10 connected workshop rooms, read repair notes, and gather the Brass Spring, Pendulum Pin, and Gear Chart to restore the town clock chime.",
"start": "front-shop",
"items": [
"Clockmaker's Apron"
],
"flags": [],
"win": "Bong! Bong! Bong! The town clock chime rings cleanly across the square thanks to your careful detective work.",
"hint": "Find the Gear Chart on the Drafting Bench, pick up the Brass Spring from the Foundry Drawer, and collect the Pendulum Pin in the Bell Loft before winding the Town Clock.",
"nodes": {
"front-shop": {
"title": "The Quiet Clock Shop",
"text": "Usually the clockmaker's shop ticks with a hundred cheerful rhythms, but today the great town clock upstairs has stopped right at 5:55!\n\nA warm note from Master Otto rests on the counter: \"Off to fetch brass oil! If you'd like to restore the 6:00 chime, check my Drafting Bench first, then visit the Foundry Alcove and Bell Loft.\"",
"choices": [
{
"label": "Walk to the sunlit Drafting Bench",
"to": "drafting-bench"
},
{
"label": "Step into the warm Foundry Alcove",
"to": "foundry-alcove"
},
{
"label": "Climb the narrow wooden stairs to the Clock Room",
"to": "clock-room"
}
]
},
"drafting-bench": {
"title": "Master Otto's Drafting Bench",
"text": "Rolls of neat ink drawings cover the oak table. Right in the center lies the official Gear Chart showing how the 12-tooth chime wheel locks into the main barrel.\n\nA margin note says: \"Keep the Brass Spring tucked in Drawer #3 of the Foundry Alcove, and never force the winding crank without the Gear Chart!\"",
"choices": [
{
"label": "Roll up the Gear Chart and head to the Foundry Alcove",
"to": "foundry-alcove",
"gives": "Gear Chart"
},
{
"label": "Return to the Main Shop",
"to": "front-shop"
}
]
},
"foundry-alcove": {
"title": "The Brass Foundry Alcove",
"text": "Rows of tiny labeled brass drawers line the stone wall. Drawer #3 is marked \"Mainsprings — Tested & Oiled\" and holds a gleaming coiled Brass Spring.\n\nBeside the drawers sits a wooden ladder leading straight up to the dusty Bell Loft.",
"choices": [
{
"label": "Take the Brass Spring and climb up to the Bell Loft",
"to": "bell-loft",
"gives": "Brass Spring"
},
{
"label": "Check the Drafting Bench first",
"to": "drafting-bench"
},
{
"label": "Step back into the Main Shop",
"to": "front-shop"
}
]
},
"bell-loft": {
"title": "The Timber Bell Loft",
"text": "Sunlight streams through round louver windows onto the big bronze town bell. Resting on a velvet cushion beside the bell hammer is a small silver Pendulum Pin.\n\nA carved tag tied to it reads: \"Locks the swinging pendulum rod smoothly into the chime cradle.\"",
"choices": [
{
"label": "Pocket the Pendulum Pin and cross the walkway to the Clock Room",
"to": "clock-room",
"gives": "Pendulum Pin"
},
{
"label": "Climb back down to the Foundry Alcove",
"to": "foundry-alcove"
}
]
},
"clock-room": {
"title": "Inside the Town Clock Room",
"text": "Huge gleaming brass gears stand tall beside the translucent clock face. The main barrel is empty, the pendulum rests motionless, and the big iron winding crank waits on its hook.",
"choices": [
{
"label": "Align the chime wheel using the Gear Chart",
"to": "gears-aligned",
"needs": "Gear Chart",
"sets": "gears_aligned",
"locked": "You need the Gear Chart from the Drafting Bench to line up the chime teeth properly."
},
{
"label": "Try turning the winding crank right away without checking the gears",
"to": "jammed-crank"
},
{
"label": "Head back down to the Main Shop to look for parts",
"to": "front-shop"
}
]
},
"jammed-crank": {
"title": "A Gentle Clunk!",
"text": "The iron crank stops with a soft clunk — without the Gear Chart and Brass Spring in place, the safety catch keeps the gears from turning.\n\nGood thing Master Otto built a safety latch! Step back and check his repair notes.",
"end": "retry"
},
"gears-aligned": {
"title": "Chime Teeth Aligned",
"text": "Following the Gear Chart, you click the 12-tooth chime wheel neatly into place. Now the open mainspring barrel is ready for its new coiled spring.",
"choices": [
{
"label": "Seat the Brass Spring into the main barrel",
"to": "spring-installed",
"needs": "Brass Spring",
"sets": "spring_installed",
"locked": "You need the Brass Spring from Drawer #3 in the Foundry Alcove."
},
{
"label": "Go down to the Foundry Alcove to fetch the Brass Spring",
"to": "foundry-alcove"
}
]
},
"spring-installed": {
"title": "Mainspring Seated",
"text": "The Brass Spring settles smoothly into the barrel with a satisfying click! Only the tall brass pendulum needs to be secured in its cradle before the chime can ring.",
"choices": [
{
"label": "Lock the pendulum with the Pendulum Pin and start the swing",
"to": "chime-restored",
"needs": "Pendulum Pin",
"locked": "You need the Pendulum Pin from the Bell Loft to secure the pendulum."
},
{
"label": "Step across to the Bell Loft to find the Pendulum Pin",
"to": "bell-loft"
}
]
},
"chime-restored": {
"title": "Six O'Clock Rings Out!",
"text": "Tick... tock... tick... tock! The brass pendulum swings in a steady golden arc, the gears turn smoothly, and at 6:00 sharp the bronze bell sends six warm chimes floating across the town square.\n\nMaster Otto walks through the front door with a big smile and hands you the Apprentice Horologist badge!",
"end": "win"
}
}
},
{
"id": "ch-treehouse-radio-signal",
"title": "The Treehouse Shortwave",
"em": "📻",
"c": "#2f7d5b",
"scene": "farm",
"ages": "8-12",
"about": "Explore 9 backyard and attic scenes, read Morse notes, and collect the Copper Coil, Tuning Dial, and Call-Sign Book to contact the mountain ranger.",
"start": "treehouse-deck",
"items": [
"Flashlight"
],
"flags": [],
"win": "CQ! CQ! Mountain Ranger Station answered loud and clear on your restored treehouse shortwave!",
"hint": "Find the Call-Sign Book on the Porch Bench, pick up the Copper Coil in the Garage Workbench, and grab the Tuning Dial in the Attic Trunk before transmitting from the Radio Desk.",
"nodes": {
"treehouse-deck": {
"title": "Static in the Cedar Treehouse",
"text": "Rain patters softly on the cedar treehouse roof. Grandpa's vintage shortwave radio hums with warm amber tubes, but only soft static crackles from the speaker!\n\nA neat index card taped beside the microphone says: \"To reach Lookout Peak Ranger Station, check my Call-Sign Book on the Porch, fetch the spare Copper Coil from the Garage, and fit the brass Tuning Dial from the Attic.\"",
"choices": [
{
"label": "Climb down to the Back Porch Bench",
"to": "porch-bench"
},
{
"label": "Step into the Garage Workbench",
"to": "garage-bench"
},
{
"label": "Sit right down at the Treehouse Radio Desk",
"to": "radio-desk"
}
]
},
"porch-bench": {
"title": "The Covered Porch Bench",
"text": "Inside a dry wooden mailbox sits Grandpa's pocket Call-Sign Book. Open to page 7 is a crisp entry:\n\n\"Lookout Peak Ranger Station — Frequency 7.120 MHz, Call Sign W7PEAK. Always install the Copper Coil before keying the transmitter!\"",
"choices": [
{
"label": "Pocket the Call-Sign Book and head to the Garage",
"to": "garage-bench",
"gives": "Call-Sign Book"
},
{
"label": "Climb back up to the Treehouse",
"to": "treehouse-deck"
}
]
},
"garage-bench": {
"title": "Grandpa's Garage Workbench",
"text": "Pegboards hold neat rows of screwdrivers and spools of wire. Inside a labeled tin marked \"7 MHz Antenna Parts\" gleams a hand-wound Copper Coil.\n\nFrom the hallway doorway, pull-down stairs lead up to the cozy Attic.",
"choices": [
{
"label": "Take the Copper Coil and climb up to the Attic Trunk",
"to": "attic-trunk",
"gives": "Copper Coil"
},
{
"label": "Check the Back Porch Bench first",
"to": "porch-bench"
},
{
"label": "Return to the Treehouse Deck",
"to": "treehouse-deck"
}
]
},
"attic-trunk": {
"title": "The Cedar Attic Trunk",
"text": "Under a folded wool blanket in the cedar trunk rests a velvet pouch holding a smooth brass Tuning Dial etched with crisp megahertz markings.\n\nA paper tag says: \"Locks right onto the main vernier shaft for pinpoint tuning!\"",
"choices": [
{
"label": "Take the Tuning Dial and head back to the Treehouse Radio Desk",
"to": "radio-desk",
"gives": "Tuning Dial"
},
{
"label": "Go back down to the Garage Workbench",
"to": "garage-bench"
}
]
},
"radio-desk": {
"title": "The Treehouse Radio Desk",
"text": "The vintage shortwave transceiver sits ready under a warm desk lamp. The antenna coil socket is empty, the tuning shaft is bare, and the frequency dial needs an exact target.",
"choices": [
{
"label": "Plug the Copper Coil snugly into the 7 MHz antenna socket",
"to": "coil-fitted",
"needs": "Copper Coil",
"locked": "You need the Copper Coil from the Garage Workbench first."
},
{
"label": "Press the transmit key right away without an antenna coil",
"to": "static-buzz"
},
{
"label": "Step back out to gather missing parts",
"to": "treehouse-deck"
}
]
},
"static-buzz": {
"title": "Only Soft Static!",
"text": "The meter needle barely wiggles — without the Copper Coil and Tuning Dial, your signal can't leave the treehouse antenna!\n\nStep back calmly and follow Grandpa's checklist.",
"end": "retry"
},
"coil-fitted": {
"title": "Antenna Resonating!",
"text": "The Copper Coil clicks into place and the signal meter springs to life with faint Morse beeps in the background! Now you need precision tuning to lock onto the ranger channel.",
"choices": [
{
"label": "Attach the brass Tuning Dial to the vernier shaft",
"to": "dial-mounted",
"needs": "Tuning Dial",
"locked": "You need the Tuning Dial from the Attic Trunk."
},
{
"label": "Go fetch the Tuning Dial from the Attic Trunk",
"to": "attic-trunk"
}
]
},
"dial-mounted": {
"title": "Pinpoint Tuning Ready",
"text": "The brass Tuning Dial glides smoothly across the glowing frequency scale! One last check: what exact frequency and call sign belong to Lookout Peak Ranger Station?",
"choices": [
{
"label": "Tune to 7.120 MHz using your Call-Sign Book and call W7PEAK",
"to": "ranger-answered",
"needs": "Call-Sign Book",
"locked": "You need the Call-Sign Book from the Porch Bench for the exact frequency."
},
{
"label": "Head down to the Porch Bench for the Call-Sign Book",
"to": "porch-bench"
}
]
},
"ranger-answered": {
"title": "Loud & Clear from Lookout Peak!",
"text": "\"This is W7PEAK, Lookout Peak Ranger Station — reading you five-by-nine in the cedar treehouse!\" a cheerful voice answers through the speaker.\n\nYou log the contact time, frequency, and weather report in Grandpa's notebook like a true amateur radio operator!",
"end": "win"
}
}
},
{
"id": "ch-mountain-weather-cabin",
"title": "Cabin on Lookout Peak",
"em": "⛰️",
"c": "#3d6a9a",
"scene": "snow",
"ages": "8-12",
"about": "Explore 10 alpine station rooms, read snow-gauge logs, and gather the Barometer Key, Radio Fuse, and Trail Flare to file the winter storm report.",
"start": "cabin-porch",
"items": [
"Wool Mittens"
],
"flags": [],
"win": "Winter storm report transmitted to Valley Dispatch! Every mountain highway crew received your early warning in time.",
"hint": "Read the Snow-Gauge Log in the Instrument Shed for the Barometer Key, find the spare Radio Fuse in the Supply Pantry, and pick up the Trail Flare in the Bunk Loft before filing the report in the Tower Room.",
"nodes": {
"cabin-porch": {
"title": "Snowfall on Lookout Peak",
"text": "Crisp snowflakes swirl past the wooden lookout cabin at 7,200 feet. A winter storm front is rolling in fast, and Valley Dispatch needs the evening barometer reading before 6 PM!\n\nA checklist pinned inside the storm door reads: \"Step 1: Unlock the brass barometer case with the Barometer Key. Step 2: Replace the blown Radio Fuse. Step 3: Set the green Trail Flare on the porch rail so the supply helicopter sees our clearing.\"",
"choices": [
{
"label": "Step across to the Snow-Gauge Instrument Shed",
"to": "instrument-shed"
},
{
"label": "Check the warm Supply Pantry inside",
"to": "supply-pantry"
},
{
"label": "Climb the ladder straight to the Lookout Tower Room",
"to": "tower-room"
}
]
},
"instrument-shed": {
"title": "The Snow-Gauge Instrument Shed",
"text": "Outside the shed stands a tall painted snow ruler reading 18 inches of fresh powder. Inside on a peg hangs the brass Barometer Key beside the snow-gauge logbook.\n\nA margin note says: \"Spare glass Radio Fuses are kept in the tin box on the top shelf of the Supply Pantry!\"",
"choices": [
{
"label": "Pocket the Barometer Key and head into the Supply Pantry",
"to": "supply-pantry",
"gives": "Barometer Key"
},
{
"label": "Return to the Cabin Porch",
"to": "cabin-porch"
}
]
},
"supply-pantry": {
"title": "The Cozy Supply Pantry",
"text": "Shelves of cocoa tins, oat crackers, and lantern candles line the pine walls. Right on the top shelf sits the red metal parts box holding a gleaming glass Radio Fuse.\n\nA narrow wooden ladder leads up from the pantry corner to the Bunk Loft.",
"choices": [
{
"label": "Take the Radio Fuse and climb up to the Bunk Loft",
"to": "bunk-loft",
"gives": "Radio Fuse"
},
{
"label": "Step out to the Instrument Shed first",
"to": "instrument-shed"
},
{
"label": "Return to the Cabin Porch",
"to": "cabin-porch"
}
]
},
"bunk-loft": {
"title": "The Timber Bunk Loft",
"text": "Warm wool blankets are folded neatly on the bunks. Inside the waterproof emergency pack beside the window lies a green signal Trail Flare.\n\nIts bright safety label says: \"Place on the outdoor steel rail ONLY after logging the barometer and radioing Valley Dispatch.\"",
"choices": [
{
"label": "Take the Trail Flare and climb into the Lookout Tower Room",
"to": "tower-room",
"gives": "Trail Flare"
},
{
"label": "Climb back down to the Supply Pantry",
"to": "supply-pantry"
}
]
},
"tower-room": {
"title": "The Glass-Walled Tower Room",
"text": "Windows wrap all four sides of the summit tower, looking out over snowy pine ridges. The brass barometer is locked inside its storm cabinet, and the dispatch radio sits dark without a fuse.",
"choices": [
{
"label": "Unlock the storm cabinet with the Barometer Key and record 29.05 inHg",
"to": "barometer-logged",
"needs": "Barometer Key",
"sets": "barometer_read",
"locked": "You need the Barometer Key from the Instrument Shed to open the brass case."
},
{
"label": "Flip the radio switch right away without checking the fuse",
"to": "dark-radio"
},
{
"label": "Climb back down to gather missing equipment",
"to": "cabin-porch"
}
]
},
"dark-radio": {
"title": "No Power on the Dial!",
"text": "The radio dial stays completely dark — remember the porch checklist! You need to log the barometer first and replace the blown Radio Fuse.\n\nStep back calmly and follow the three steps in order.",
"end": "retry"
},
"barometer-logged": {
"title": "Storm Pressure Recorded!",
"text": "The barometer needle sits squarely at 29.05 inHg — falling fast! You log the exact reading and wind direction in the station ledger. Now it's time to restore power to the dispatch radio.",
"choices": [
{
"label": "Snap the fresh Radio Fuse into the transmitter and send the report",
"to": "report-sent",
"needs": "Radio Fuse",
"sets": "report_sent",
"locked": "You need the spare Radio Fuse from the Supply Pantry."
},
{
"label": "Head down to the Supply Pantry for the Radio Fuse",
"to": "supply-pantry"
}
]
},
"report-sent": {
"title": "Valley Dispatch Confirmed!",
"text": "\"Copy that, Lookout Peak — 29.05 inHg and 18 inches of snow logged!\" answers Valley Dispatch. \"Set your green beacon on the rail so our morning weather plane can spot your ridge!\"",
"choices": [
{
"label": "Mount the green Trail Flare on the porch steel rail",
"to": "storm-complete",
"needs": "Trail Flare",
"locked": "You need the green Trail Flare from the Bunk Loft."
},
{
"label": "Go fetch the Trail Flare from the Bunk Loft",
"to": "bunk-loft"
}
]
},
"storm-complete": {
"title": "Lookout Peak Mission Complete!",
"text": "A steady emerald glow shines calmly from the snow-dusted porch rail against the winter dusk. Inside the warm cabin, the kettle whistles as Valley Dispatch broadcasts your storm advisory across the entire mountain pass!",
"end": "win"
}
}
},
{
"id": "ch-lighthouse-keepers-log",
"title": "The Lighthouse Keeper's Log",
"em": "💡",
"c": "#2f4f8a",
"scene": "sea",
"ages": "8-12",
"about": "Explore a foggy coastal lighthouse across 11 scenes, reading logbook entries and tide tables to find the Lens Key and set the Fuel Valve correctly to light the beacon.",
"start": "entry-hall",
"items": [
"Pocket Notebook"
],
"flags": [],
"win": "The Fresnel beacon blazes across the fog! Every ship off Point Reyes can see the harbor safely tonight.",
"hint": "Read the Keeper's Log in the Desk Room, check the Tide Table in the Boathouse to learn where the Lens Key was stowed, and calibrate the Fuel Valve to Half-Open before climbing to the Lantern Room.",
"nodes": {
"entry-hall": {
"title": "The Foggy Lighthouse Entry",
"text": "Thick ocean fog rolls against the whitewashed stone tower of Point Reyes Lighthouse. Dusk is arriving early, and the head keeper has been delayed in town by a washed-out road.\n\nBefore you stands a spiral iron staircase climbing up to the Service Room and Lantern Room, a wooden door to the Keeper's Desk, and a stone arch leading down to the Boathouse.",
"choices": [
{
"label": "Open the door to the Keeper's Desk",
"to": "keepers-desk"
},
{
"label": "Walk down the stone steps to the Boathouse",
"to": "boathouse"
},
{
"label": "Climb the iron stairs to the Service Room",
"to": "service-room"
}
]
},
"keepers-desk": {
"title": "The Keeper's Desk & Logbook",
"text": "An open leather logbook lies beside a brass inkwell. Today's entry reads:\n\n\"Oct 14 — High fog expected at 6 PM. I hid the Brass Lens Key inside the red Tide Box down in the Boathouse so salt spray wouldn't rust it. REMINDER: Before lighting the Fresnel lamp, always set the Fuel Valve in the Service Room to HALF-OPEN (never Full-Blast, or the wick smokes out!).\"",
"choices": [
{
"label": "Copy the Fuel Valve rule into your Pocket Notebook and head to the Boathouse",
"to": "boathouse",
"sets": "read_logbook"
},
{
"label": "Return to the Entry Hall",
"to": "entry-hall",
"sets": "read_logbook"
}
]
},
"boathouse": {
"title": "The Timber Boathouse",
"text": "Waves lap softly against the cedar pilings below. On the wall hangs a brass Tide Table showing tonight's high tide at 7:15 PM.\n\nRight underneath sits a latched red wooden Tide Box with a small note: \"Check the Keeper's Logbook first so you know how to operate the lamp safely.\"",
"choices": [
{
"label": "Unlatch the red Tide Box and retrieve the Brass Lens Key",
"to": "tide-box-opened",
"gives": "Brass Lens Key",
"needsFlag": "read_logbook",
"locked": "Read the Keeper's Logbook in the Desk Room first so you know what to look for."
},
{
"label": "Study the Tide Table carefully",
"to": "tide-table-view"
},
{
"label": "Climb back up to the Entry Hall",
"to": "entry-hall"
}
]
},
"tide-table-view": {
"title": "Reading the Coastal Tide Table",
"text": "The tide chart lists three vessels expected past the headland before midnight: a timber schooner, a mail steamer, and a fishing sloop.\n\nA penciled margin note says: \"When visibility drops below half a mile, the Fresnel beacon must be lit by 6:00 PM sharp!\"",
"choices": [
{
"label": "Step back into the Boathouse",
"to": "boathouse"
}
]
},
"tide-box-opened": {
"title": "The Brass Lens Key",
"text": "Inside the velvet-lined red Tide Box gleams the heavy Brass Lens Key, along with a spare striker flint for the main lamp.\n\nNow you have what you need to unlock the Lantern Room hatch — just remember to set the Fuel Valve in the Service Room along the way!",
"choices": [
{
"label": "Climb up to the Service Room",
"to": "service-room"
}
]
},
"service-room": {
"title": "The Oil & Fuel Service Room",
"text": "Copper oil pipes run up through the ceiling toward the great lamp above. A brass Fuel Valve wheel has three labeled stops: CLOSED, HALF-OPEN, and FULL-BLAST.\n\nAbove your head, a locked steel hatch leads up into the glass Lantern Room.",
"choices": [
{
"label": "Turn the Fuel Valve carefully to HALF-OPEN",
"to": "valve-calibrated",
"sets": "valve_half_open"
},
{
"label": "Crank the Fuel Valve all the way to FULL-BLAST",
"to": "smoky-wick"
},
{
"label": "Unlock the steel hatch and climb into the Lantern Room",
"to": "lantern-room",
"needs": "Brass Lens Key",
"locked": "The steel hatch is locked — find the Brass Lens Key in the Boathouse first."
},
{
"label": "Go back down to the Entry Hall",
"to": "entry-hall"
}
]
},
"valve-calibrated": {
"title": "Steady Oil Pressure",
"text": "The brass pointer clicks neatly onto HALF-OPEN. The pressure gauge settles right in the green zone with a quiet, steady hum — exactly as the Keeper's Logbook instructed!",
"choices": [
{
"label": "Unlock the hatch and climb to the Lantern Room",
"to": "lantern-room",
"needs": "Brass Lens Key",
"locked": "You still need the Brass Lens Key from the Boathouse to open the hatch."
},
{
"label": "Head down to the Entry Hall to find the key",
"to": "entry-hall"
}
]
},
"smoky-wick": {
"title": "Too Much Pressure!",
"text": "Oil rushes up the pipe too fast and dark soot puffs out of the test vent — just like the Keeper's Logbook warned! You quickly shut the line before any harm is done.\n\nStep back and check the logbook's exact valve setting.",
"end": "retry"
},
"lantern-room": {
"title": "Inside the Glass Lantern Room",
"text": "You emerge into a dazzling circular room surrounded by curved glass prisms — the giant Fresnel lens! Fog presses right against the windows, and out on the dark sea a ship's foghorn sounds a low note.\n\nThe brass ignition lever waits beside the central wick.",
"choices": [
{
"label": "Pull the ignition lever and light the Fresnel beacon",
"to": "beacon-lit",
"needsFlag": "valve_half_open",
"locked": "The oil gauge reads zero — go back to the Service Room and set the Fuel Valve to HALF-OPEN first."
},
{
"label": "Climb back down to the Service Room",
"to": "service-room"
}
]
},
"beacon-lit": {
"title": "The Beacon Blazes!",
"text": "A clean golden flame catches instantly! The curved glass prisms focus the light into a brilliant sweeping beam that cuts straight through the coastal fog.\n\nFar below on the water, the mail steamer sounds two grateful blasts on its horn as it rounds the headland safely. You sign today's date in the Keeper's Logbook: \"Beacon lit on time — all ships safe.\"",
"end": "win"
}
}
}
];
