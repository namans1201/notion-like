# notion-like - branch `Fixed-2`

Version pinning and dependency elimination, building on `Fixed`. This is the
second link in a three-branch chain:

`main` -> `Fixed` -> **`Fixed-2`** -> `deleted`

For the project overview and the full branch table, see the README on `main`.

## What this branch changes

- 2 commits ahead, 0 commits behind `main`
- 30 files changed, 3870 insertions, 2999 deletions
- Commits: "Fixed config file" (inherited from `Fixed`), then "Fixed versions with eliminations"

Adds to the `Fixed` work by pinning dependency versions and removing packages
that were not needed. Beyond the lockfile, it touches:

| File | Change |
| --- | --- |
| `tsconfig.app.json` | compiler options adjusted, 10 lines |
| `vite.config.ts` | 4 lines added |
| `tailwind.config.ts` | carried over from `Fixed` |

## Status

**Not the latest.** `deleted` builds on this branch and is the tip of the chain.

Because this branch contains everything in `Fixed`, that branch is redundant once
this one exists.

## Run

```bash
npm install
npm run dev
```
