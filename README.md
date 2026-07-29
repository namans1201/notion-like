# notion-like

A Notion-style block editor in the browser. Rich-text notes with slash commands,
a selection bubble toolbar, callouts, collapsible toggles, syntax-highlighted
code blocks with per-block language selection, emoji picking, colour styling,
keyboard shortcuts, note templates, passcode-protected notes and a trash view.

Originally scaffolded from a Lovable template, then developed well past it: 276
commits on the main line.

## Features

- **Slash command menu** for inserting blocks, `editor/SlashCommandMenu.tsx`
- **Bubble toolbar** on text selection, `editor/BubbleToolbar.tsx`
- **Custom block types**: callouts (`CalloutExtension.ts`) and collapsible
  toggles (`ToggleExtension.ts`)
- **Code blocks** with a language selector, `editor/CodeBlockWithLanguage.tsx`
- **Spelling and grammar toggle**, the most recent feature on the main line
- **Emoji picker** and **colour picker**
- **Keyboard shortcuts**, `editor/KeyboardShortcuts.tsx`
- **Templates** via `TemplateDialog.tsx`
- **Passcode protection** via `PasscodeDialog.tsx`
- **Trash** with restore, `TrashView.tsx`

## Stack

- Vite, React, TypeScript
- Tailwind CSS with shadcn/ui, the full primitive set under `src/components/ui/`
- 68 runtime dependencies

## Structure

```
src/
  App.tsx
  components/
    HomeView.tsx          note list and landing view
    NoteEditor.tsx         the editor shell
    AppSidebar.tsx         navigation
    Header.tsx
    HeroSection.tsx, IntroSection.tsx, ArticleCard.tsx
    TrashView.tsx          deleted notes
    TemplateDialog.tsx     note templates
    PasscodeDialog.tsx     per-note passcode gate
    editor/
      SlashCommandMenu.tsx
      BubbleToolbar.tsx
      CalloutExtension.ts
      ToggleExtension.ts
      CodeBlockWithLanguage.tsx
      EmojiPicker.tsx
      ColorPicker.tsx
      KeyboardShortcuts.tsx
    ui/                    shadcn primitives
```

## Run

```bash
npm install
npm run dev
```

```bash
npm run build     # production build
```

## Branches

The three non-default branches form a single linear chain built on top of `main`,
not independent alternatives. Each includes the one before it:

`main` -> `Fixed` -> `Fixed-2` -> `deleted`

| Branch | Head | Last commit | Relative to `main` | What it contains |
| --- | --- | --- | --- | --- |
| `main` (default) | `aeb61192` | 2026-03-08 | baseline | 276 commits of feature work, ending with the spell-check toggle and undo line. This is the oldest tip of the four, and every other branch builds on it. |
| `Fixed` | `cef3cfdf` | 2026-05-27 | 1 ahead, 0 behind | Dependency and config repair pass. 13 files changed, 3456 insertions, 2772 deletions, largely lockfile churn plus fixes to `tailwind.config.ts`, `command.tsx` and `textarea.tsx`. Commit: "Fixed config file". |
| `Fixed-2` | `462c7eab` | 2026-06-08 11:06 | 2 ahead, 0 behind | Adds version pinning and removals on top of `Fixed`. 30 files changed, 3870 insertions, 2999 deletions, touching `tsconfig.app.json` and `vite.config.ts`. Commit: "Fixed versions with eliminations". |
| `deleted` | `0c775e8d` | 2026-06-08 11:35 | 3 ahead, 0 behind | Latest. Removes unused files on top of `Fixed-2`, mostly unreferenced shadcn primitives. 86 files changed, 3865 insertions, 7937 deletions. The large deletion count is the cleanup itself. Commit: "Deleted unused files". |

**Latest branch: `deleted`**, 2026-06-08 11:35, and it is the tip of the chain.

Every branch is 0 commits behind `main`, so nothing has diverged; this is a
straight line. `deleted` is a strict superset of all three others, which means
merging it into `main` is a fast-forward with no conflicts.

Worth noting that the default branch `main` is the **oldest** of the four tips.
Visitors therefore land on the state before the config repair and cleanup work.
The branch name `deleted` also reads like a discard rather than the most advanced
state, which it is. Consider merging `deleted` into `main` and then removing the
three intermediate branches, or at least renaming `deleted` to something like
`cleanup` to reflect what it holds.
