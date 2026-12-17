# Word Castle (built copy)

This folder is the built Word Castle app. Its source lives in the
[wordcastle](https://github.com/thecorcoran/wordcastle) repository (TypeScript, with tests).

To update it, in a checkout of wordcastle:

    npm ci
    npm run build --workspace=packages/core
    npm run build --workspace=apps/spelling -- --base=/reading/word-castle/

then replace this folder's contents with `apps/spelling/dist/` (keep this BUILD.md).

**House look (Dec 2026).** After copying a new build in, add back to `index.html`
the two lines that give Word Castle the LearningFolk top bar: the
`<link rel="stylesheet" href="/lf-app.css">` plus the small Georgia-headings
`<style>` in the head, and the `<header class="lf-bar">…</header>` right after
`<body>` (see git history). Better still, move them into the wordcastle source.
