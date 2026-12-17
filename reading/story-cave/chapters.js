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
}
];
