## NoteCraft — Notion Feature Audit

### What You Already Have

- Bold, Italic, Strikethrough, Inline Code, Highlight
- Headings (H1, H2, H3)
- Bullet List, Ordered List, Task List (with nesting)
- Blockquote, Horizontal Rule
- Undo/Redo
- Pin, Lock, Delete
- Folders, Search, Trash with restore

---

### Notion Features You Can Add (ranked by impact and feasibility with TipTap)


| #      | Feature                                                                                   | Complexity      | How                                                                       |
| ------ | ----------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------- |
| **1**  | **Slash Command Menu** — Type `/` to insert blocks (headings, lists, code, divider, etc.) | Medium          | TipTap `@tiptap/suggestion` extension + floating menu                     |
| **2**  | **Code Block with Syntax Highlighting** — Multi-line code with language selector          | Easy            | Already have `@tiptap/extension-code-block-lowlight` installed but unused |
| **3**  | **Color & Background Color for Text** — Pick text/highlight colors                        | Medium          | TipTap `@tiptap/extension-color` + `@tiptap/extension-text-style`         |
| **4**  | **Link Support** — Insert/edit hyperlinks inline                                          | Easy            | TipTap `@tiptap/extension-link`                                           |
| **5**  | **Image Embedding** — Paste or upload images into notes                                   | Medium          | TipTap `@tiptap/extension-image` + base64 or blob URL storage             |
| **6**  | **Table Support** — Insert and edit tables                                                | Medium          | TipTap `@tiptap/extension-table` family                                   |
| **7**  | **Floating Toolbar** — Select text to see a bubble menu for formatting                    | Easy            | TipTap `BubbleMenu` component (built-in)                                  |
| **8**  | **Drag-to-Reorder Blocks** — Drag handle on each block to reorder                         | Hard            | TipTap drag handle extension or custom node views                         |
| **9**  | **Toggle/Collapsible Blocks** — Expandable sections                                       | Medium          | Custom TipTap node extension                                              |
| **10** | **Callout/Info Blocks** — Colored boxes with icons (tip, warning, info)                   | Medium          | Custom TipTap node                                                        |
| **11** | **Emoji Picker** — Insert emojis via toolbar or `:` shortcut                              | Easy            | Simple popover or TipTap suggestion                                       |
| **12** | **Note Cover Image & Icon** — Decorative header per note                                  | Easy            | UI-only, add fields to Note type                                          |
| **13** | **Word/Character Count** — Display in footer                                              | Easy            | TipTap `@tiptap/extension-character-count`                                |
| **14** | **Keyboard Shortcuts** — Markdown shortcuts (e.g. `**bold**`, `# heading`)                | Already partial | StarterKit includes basic ones; can add more                              |
| **15** | **Export (Markdown/PDF)** — Download notes                                                | Medium          | Convert HTML to markdown or use `window.print()`                          |
| **16** | **Duplicate Note**                                                                        | Easy            | Clone note object                                                         |
| **17** | **Favorites / Starred Notes** — Separate from pinned                                      | Easy            | Add `starred` field                                                       |
| **18** | **Tags with Filter UI** — Click tags to filter notes                                      | Easy            | Already have `tags` in the data model, just need UI                       |
| **19** | **Breadcrumb Navigation** — Show Folder > Note path                                       | Easy            | UI component                                                              |
| **20** | **Template Notes** — Start from pre-built templates (meeting notes, journal, etc.)        | Medium          | Predefined content starters                                               |


---

### Recommended Priority (best bang for effort)

**Quick wins (easy, high impact):**

1. Slash Command Menu — the signature Notion feature
2. Code Block with Syntax Highlighting — already installed, just wire it up
3. Link Support
4. Floating Bubble Menu on text selection
5. Word/Character Count

**Medium effort, high value:**
6. Image Embedding
7. Table Support
8. Callout Blocks
9. Note Cover Image & Icon
10. Export to Markdown  
  
Implement them all.