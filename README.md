# Learning Folk

The site at **learningfolk.com**, served by Cloudflare (a Worker connected to this repo; every push to `main` deploys).

- `/` is the **Learning Folk** house page: the science of reading, with the family as the child's first teacher.
- `/reading/` is **Reading Folk**, the learning-to-read program: the five-stage path plus Read to Me, Sound Games, Handwriting Sheets, Read It Again, Stage Check and First Real Books.
- `/little-books/` is **Little Books**, the printable decodable books (formerly MiniBook), on its own and as part of Reading Folk. Open a stage with `?stage=1`…`5` (or `?shelf=together` / `draw`); add `&from=reading` for a link back to the path. `book-data.js` holds every book; `print.js` makes the one-sheet PDF with the bundled `vendor/pdf-lib.min.js` (MIT). `editor.html` is Make your own; `tracker.html` is the skills tracker for teachers.
- `/reading/story-desk/` is **Story Desk**: children draw and tell (stage 1), draw and label (stage 2), or make six-picture story boards (stages 3–5). Finished stories go on each child's bookshelf; story boards print as a little book through `little-books/print.js`. Everything is kept in the browser (IndexedDB); grown-ups can save and restore a copy, and bring in stories from the earlier Story Desk's folder. The family-blog Story Desk at thecorcoran.github.io/StoryDesk is separate and unchanged.
- **The house (moved in Nov 2026).** Every app now lives here: `/reading/sound-studio/`, `/reading/word-castle/` (built copy; source in the wordcastle repo, see its BUILD.md), `/reading/story-cave/`, `/number/fact-garden/` and `/week/` (On The Frig). Their old thecorcoran.github.io addresses show a one-time page that brings each family's saved progress across (`/move/`: `apps.js` lists exactly which browser keys and databases each app owns; `send.js` runs on the old address, `index.html` receives here) and then forwards. Every service worker here clears only its own caches, since all the apps now share one address.
- `/today/` is **Today**: one plan for each child's whole day, reading and math together, with This week and a fridge print. It builds the day from each program's plan file (`reading/plan.js`, `number/plan.js`); `/reading/today/` forwards here.
- `/family/` is **Our family**: each child's name, reading stage and math stage (Number Folk, 1–6, or none), plus **How we use Learning Folk**: for the whole family, each program is *our program* (the full plan, with any tools left out), *just some tools* (only the ticked ones, alongside another curriculum) or *not using* (hidden; nothing deleted). Stored in `lf-family` as `settings`; `LFFamily.toolOn(program, key)` is what Today asks. set once (`family/family.js`, stored on the device under `lf-family`). Every tool loads `family.js`, keeps each child's progress under `<key>@<childId>` (progress from before the family belongs to the first child, adopted on first read), and shows a who's-here button in the bottom corner. On The Frig adds the children as people with their stages; Story Desk uses the family as its children. `/family/shelf/` is the **Family Bookshelf**: per child, stories made (Story Desk), little books read aloud (Read It Again), Story Cave adventures, read-alouds shared and told back (Read to Me), sounds known (Sound Studio), castle words (Word Castle), the Fact Garden table, and stages finished.
- `_redirects` forwards the older addresses (`/read-to-me/` and so on) to `/reading/…`.
- `/number/` is **Number Folk**, the math program (begun Nov 2026): six stages from counting to fractions, ending where the Curriculum of the River (grades 6–8) begins. `/number/try/` is Try a day; `/number/everything/` the whole path, with what is ready and what is coming. `number/plan.js` holds its part of Today. `/number/table/` is **Number Table**: a lesson each weekday for the grown-up to lead, in order (24 per stage for stages 1–2; `build_lessons.py` checks them and writes `lessons.json`; each child's place is kept under `learningfolk.numbertable.v1`). `/number/games/` is **Number Games**: six card, dice and bean games per stage for stages 1–2, with dot cards, number cards, ten-frames, a track to 20 and a Shut the Box board drawn on the page to print. Stages 3–6 have a weekday number talk on Today until their lessons are written; Fact Garden at stages 5–6.
- Writing Folk will follow under the same house.

No trackers, no external scripts or fonts. Progress and recordings stay on the family's device.

## Checking before it goes live

Every push to `main` is live on learningfolk.com within a minute, so check first:

    pip install playwright && python -m playwright install chromium     # once
    python tests/run.py                                                  # everything (about a minute)
    python tests/run.py --static                                         # the quick checks, no browser

GitHub runs the same tests on every push (`.github/workflows/test.yml`); a red cross on a commit means something needs a look. For bigger changes, work on a branch, let the tests pass, then merge to `main`.

The tests fail when a page loads anything from outside the site, when a tool keeps something that is not in **`family/apps.js`** (the one list of every tool and what it keeps on the device, which decides what "Save everything to a file" carries), when a page is not kept offline, or when a page shows a script error or a broken link. A new tool goes into `family/apps.js`, and if it has no worker of its own, into `FILES` in `/sw.js`. Name its keys `learningfolk.<tool>.v1` and its databases `learningfolk-<tool>`.

**Keeping families' work safe.** Our family shows whether the browser has agreed to keep Learning Folk's saved work, warns Safari users to add it to the Home Screen (Safari may otherwise clear a site's saved work after about a week away), and shows when the family last saved everything to a file. The family record (`lf-family`) carries a `version` so later changes can upgrade it.

