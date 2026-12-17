/* Story Cave chapter adventures: longer stories where you choose your path and fill a backpack.
   Brought over from the MindGarden Story Quest adventures. */
window.SC_CHAPTERS = [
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
}
];
