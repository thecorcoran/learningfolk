# Word Castle (built copy)

This folder is the built Word Castle app. Its source lives in the
[wordcastle](https://github.com/thecorcoran/wordcastle) repository (TypeScript, with tests).

To update it, in a checkout of wordcastle:

    npm ci
    npm run build --workspace=packages/core
    npm run build --workspace=apps/spelling -- --base=/reading/word-castle/

then replace this folder's contents with `apps/spelling/dist/` (keep this BUILD.md).
