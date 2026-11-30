# Learning Folk

The site at **learningfolk.com**, served by Cloudflare (a Worker connected to this repo; every push to `main` deploys).

- `/` is the **Learning Folk** house page: the science of reading, with the family as the child's first teacher.
- `/reading/` is **Reading Folk**, the learning-to-read program: the five-stage path plus Read to Me, Sound Games, Handwriting Sheets, Read It Again, Stage Check and First Real Books.
- `/little-books/` is **Little Books**, the printable decodable books (formerly MiniBook), on its own and as part of Reading Folk. Open a stage with `?stage=1`…`5` (or `?shelf=together` / `draw`); add `&from=reading` for a link back to the path. `book-data.js` holds every book; `print.js` makes the one-sheet PDF with the bundled `vendor/pdf-lib.min.js` (MIT). `editor.html` is Make your own; `tracker.html` is the skills tracker for teachers.
- `/reading/story-desk/` is **Story Desk**: children draw and tell (stage 1), draw and label (stage 2), or make six-picture story boards (stages 3–5). Finished stories go on each child's bookshelf; story boards print as a little book through `little-books/print.js`. Everything is kept in the browser (IndexedDB); grown-ups can save and restore a copy, and bring in stories from the earlier Story Desk's folder. The family-blog Story Desk at thecorcoran.github.io/StoryDesk is separate and unchanged.
- **The house (moved in Nov 2026).** Every app now lives here: `/reading/sound-studio/`, `/reading/word-castle/` (built copy; source in the wordcastle repo, see its BUILD.md), `/reading/story-cave/`, `/number/fact-garden/` and `/week/` (On The Frig). Their old thecorcoran.github.io addresses show a one-time page that brings each family's saved progress across (`/move/`: `apps.js` lists exactly which browser keys and databases each app owns; `send.js` runs on the old address, `index.html` receives here) and then forwards. Every service worker here clears only its own caches, since all the apps now share one address.
- `_redirects` forwards the older addresses (`/read-to-me/` and so on) to `/reading/…`.
- Number Folk (math) and Writing Folk will follow under the same house.

No trackers, no external scripts or fonts. Progress and recordings stay on the family's device.
