# NoteCraft

NoteCraft is a local-first rich-text notes app built with React, TypeScript,
Vite, Tiptap, Tailwind CSS, and shadcn/ui.

## Features

- Rich-text notes with slash commands, tables, tasks, code blocks, and images
- Folders, tags, search, pinning, starring, templates, and trash recovery
- Note passcodes and a puzzle-based workspace lock
- Local browser persistence with no backend dependency
- Responsive light and dark interfaces

## Development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

The development server runs at `http://localhost:8080`.

## Validation

```sh
npm run check
```

This runs strict TypeScript checking, ESLint, and the production build.

## Storage

Notes, folders, theme state, authentication state, and the note passcode are
stored in `localStorage`. The note lock is a local privacy feature, not
encryption; anyone with access to the browser profile can inspect stored data.
