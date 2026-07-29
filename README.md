# notion-like - branch `deleted`

**This is the latest and most advanced branch in the repository** (2026-06-08
11:35). Despite the name, nothing of value was discarded here: the branch removes
files that were never referenced.

It is the tip of a three-branch chain:

`main` -> `Fixed` -> `Fixed-2` -> **`deleted`**

For the project overview and the full branch table, see the README on `main`.

## What this branch changes

- 3 commits ahead, 0 commits behind `main`
- 86 files changed, 3865 insertions, 7937 deletions
- Commits: "Fixed config file", "Fixed versions with eliminations", then "Deleted unused files"

The final commit removes unreferenced files, mostly shadcn/ui primitives that
were scaffolded in but never imported. The large deletion count is that cleanup.
It also carries the config repair from `Fixed` and the version pinning from
`Fixed-2`.

## Why this is the branch to use

It is a strict superset of `main`, `Fixed` and `Fixed-2`. All three are fully
contained in it, and it is 0 commits behind `main`, so merging it into `main`
would be a fast-forward with no conflicts to resolve.

The default branch `main` is the oldest tip of the four, so visitors to the
repository currently land on the state before the config repair, the version
pinning and the cleanup.

## A note on the name

`deleted` reads like a discarded branch rather than the most current state, which
is what it actually is. Renaming it to something like `cleanup`, or merging it
into `main` and deleting the three intermediates, would make the repository
easier to navigate.

## Run

```bash
npm install
npm run dev
```
