# notion-like - branch `Fixed`

A dependency and configuration repair pass on top of `main`. This is the first
link in a three-branch chain:

`main` -> **`Fixed`** -> `Fixed-2` -> `deleted`

For the project overview and the full branch table, see the README on `main`.

## What this branch changes

- 1 commit ahead, 0 commits behind `main`
- 13 files changed, 3456 insertions, 2772 deletions
- Commit: "Fixed config file"

Most of the line count is lockfile churn. The meaningful edits are:

| File | Change |
| --- | --- |
| `tailwind.config.ts` | configuration fix |
| `src/components/ui/command.tsx` | single-line fix |
| `src/components/ui/textarea.tsx` | single-line fix |

No editor features are added or removed here. The block editor, slash commands,
bubble toolbar, callouts, toggles and code blocks are all inherited from `main`
unchanged.

## Status

**Not the latest.** Two branches build further on this one, and `deleted` is the
tip of the chain. This branch is superseded by both `Fixed-2` and `deleted`.

Being 0 commits behind `main` means nothing here has diverged; this is a straight
line of history.

## Run

```bash
npm install
npm run dev
```
