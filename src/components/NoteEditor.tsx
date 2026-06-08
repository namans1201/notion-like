import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Highlight } from "@tiptap/extension-highlight";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { Link } from "@tiptap/extension-link";
import { Image } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { createCodeBlockWithLanguage } from "./editor/CodeBlockWithLanguage";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { createLowlight } from "lowlight";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import GlobalDragHandle from "tiptap-extension-global-drag-handle";
import { useEffect, useCallback, useRef, useState } from "react";
import type { Note } from "@/types/note";
import {
  Bold, Italic, Strikethrough, Code, List, ListOrdered, CheckSquare,
  Heading1, Heading2, Heading3, Quote, Minus, Highlighter, Undo, Redo,
  Pin, PinOff, Trash2, Lock, Unlock, Link as LinkIcon, Image as ImageIcon,
  Table as TableIcon, Code2, Download, Copy, AlertCircle, Star, StarOff,
  ChevronRight, X, Plus, ChevronsUpDown, SpellCheck,
} from "lucide-react";
import { SlashCommands } from "./editor/SlashCommandMenu";
import { Callout } from "./editor/CalloutExtension";
import { ToggleBlock } from "./editor/ToggleExtension";
import BubbleToolbar from "./editor/BubbleToolbar";
import KeyboardShortcuts from "./editor/KeyboardShortcuts";
import ColorPicker from "./editor/ColorPicker";
import EmojiPicker from "./editor/EmojiPicker";

const lowlight = createLowlight({
  bash,
  css,
  html: xml,
  javascript,
  json,
  python,
  sql,
  typescript,
  xml,
  yaml,
});

const EMOJI_LIST = ["📝", "💡", "🎯", "🔥", "⭐", "📌", "🚀", "💎", "🎨", "📚", "✅", "❤️", "🧠", "🌟", "📋"];

interface NoteEditorProps {
  note: Note;
  folderName?: string;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleLock: (id: string) => void;
  onToggleStar: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
}

export default function NoteEditor({
  note, folderName, onUpdate, onDelete, onTogglePin, onToggleLock, onToggleStar,
  onDuplicate, onAddTag, onRemoveTag,
}: NoteEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);
  const [, forceUpdate] = useState(0);
  const [spellCheck, setSpellCheck] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
        link: false,
      }),
      Placeholder.configure({ placeholder: "Type '/' for commands..." }),
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "text-primary underline cursor-pointer" } }),
      Image.configure({ inline: false, allowBase64: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      createCodeBlockWithLanguage(lowlight),
      CharacterCount,
      Color,
      TextStyle,
      SlashCommands,
      Callout,
      ToggleBlock,
      GlobalDragHandle.configure({
        dragHandleWidth: 24,
        dragHandleSelector: ".drag-handle",
      }),
    ],
    content: note.content,
    onUpdate: ({ editor }) => {
      onUpdate(note.id, { content: editor.getHTML() });
    },
    onTransaction: () => {
      forceUpdate((n) => n + 1);
    },
    editorProps: {
      attributes: {
        class: "prose prose-neutral max-w-none focus:outline-none min-h-[60vh] px-1 py-2",
      },
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== note.content) {
      editor.commands.setContent(note.content || "");
    }
  }, [editor, note.id, note.content]);

  const handleExportMarkdown = useCallback(() => {
    const el = document.createElement("div");
    el.innerHTML = note.content;
    const text = `# ${note.title}\n\n${el.innerText}`;
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title || "untitled"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [note]);

  const handleSetCover = useCallback(() => {
    const url = window.prompt("Enter cover image URL:", note.coverImage || "");
    if (url !== null) {
      onUpdate(note.id, { coverImage: url || undefined });
    }
  }, [note, onUpdate]);

  const handleSetLink = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", prev || "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }, [editor]);

  const handleInsertImage = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const handleInsertTable = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  const handleAddTag = useCallback(() => {
    const tag = newTag.trim();
    if (tag) {
      onAddTag(note.id, tag);
      setNewTag("");
      setShowTagInput(false);
    }
  }, [newTag, note.id, onAddTag]);

  const tbBtn = (title: string, onClick: () => void, active: boolean | undefined, children: React.ReactNode) => (
    <button
      type="button"
      key={title}
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-md transition-colors ${
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );

  if (!editor) return null;

  const charCount = editor.storage.characterCount;

  return (
    <div className="flex flex-col h-full">
      {/* Cover Image */}
      {note.coverImage && (
        <div className="relative h-40 w-full overflow-hidden group">
          <img src={note.coverImage} alt="Cover" className="w-full h-full object-cover" />
          <button
            onClick={handleSetCover}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 px-2 py-1 rounded bg-background/80 text-xs text-foreground transition-opacity"
          >
            Change cover
          </button>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="px-8 pt-3 flex items-center gap-1 text-xs text-muted-foreground">
        <span>NoteCraft</span>
        <ChevronRight className="w-3 h-3" />
        <span>{folderName || "Uncategorized"}</span>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground">{note.title || "Untitled"}</span>
      </div>

      {/* Title with Icon */}
      <div className="px-8 pt-3 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-2xl hover:bg-muted rounded p-1 transition-colors relative"
            title="Set icon"
          >
            {note.icon || "📄"}
          </button>
          {showEmojiPicker && (
            <div className="absolute z-50 mt-12 p-2 rounded-lg border border-border bg-popover shadow-lg grid grid-cols-5 gap-1">
              {EMOJI_LIST.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onUpdate(note.id, { icon: emoji });
                    setShowEmojiPicker(false);
                  }}
                  className="text-xl p-1.5 rounded hover:bg-muted transition-colors"
                >
                  {emoji}
                </button>
              ))}
              <button
                onClick={() => {
                  onUpdate(note.id, { icon: undefined });
                  setShowEmojiPicker(false);
                }}
                className="text-xs p-1.5 rounded hover:bg-muted transition-colors col-span-5 text-muted-foreground"
              >
                Remove icon
              </button>
            </div>
          )}
          {!note.coverImage && (
            <button onClick={handleSetCover} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              + Add cover
            </button>
          )}
        </div>
        <input
          ref={titleRef}
          value={note.title}
          onChange={(e) => onUpdate(note.id, { title: e.target.value })}
          className="w-full text-3xl font-bold bg-transparent border-none outline-none font-serif placeholder:text-muted-foreground/40"
          placeholder="Untitled"
        />
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(note.updatedAt).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
          })}
        </p>

        {/* Tags */}
        <div className="flex items-center gap-1 mt-2 flex-wrap">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-xs text-muted-foreground"
            >
              #{tag}
              <button onClick={() => onRemoveTag(note.id, tag)} className="hover:text-foreground">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {showTagInput ? (
            <input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddTag();
                if (e.key === "Escape") setShowTagInput(false);
              }}
              onBlur={handleAddTag}
              placeholder="tag name"
              className="text-xs px-2 py-0.5 rounded-full border border-input bg-background w-24 outline-none"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setShowTagInput(true)}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs text-muted-foreground hover:bg-muted transition-colors"
            >
              <Plus className="w-3 h-3" /> tag
            </button>
          )}
        </div>
      </div>

      {/* Toolbar Row 1 */}
      <div className="px-8 py-2 flex items-center gap-0.5 flex-wrap border-b border-border">
        {tbBtn("Bold", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"), <Bold className="w-4 h-4" />)}
        {tbBtn("Italic", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"), <Italic className="w-4 h-4" />)}
        {tbBtn("Strikethrough", () => editor.chain().focus().toggleStrike().run(), editor.isActive("strike"), <Strikethrough className="w-4 h-4" />)}
        {tbBtn("Inline Code (Ctrl+E)", () => editor.chain().focus().toggleCode().run(), editor.isActive("code"), <Code className="w-4 h-4" />)}
        {tbBtn("Highlight", () => editor.chain().focus().toggleHighlight().run(), editor.isActive("highlight"), <Highlighter className="w-4 h-4" />)}
        <ColorPicker editor={editor} />

        <div className="w-px h-5 bg-border mx-1" />

        {tbBtn("Heading 1", () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive("heading", { level: 1 }), <Heading1 className="w-4 h-4" />)}
        {tbBtn("Heading 2", () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }), <Heading2 className="w-4 h-4" />)}
        {tbBtn("Heading 3", () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading", { level: 3 }), <Heading3 className="w-4 h-4" />)}

        <div className="w-px h-5 bg-border mx-1" />

        {tbBtn("Bullet List", () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"), <List className="w-4 h-4" />)}
        {tbBtn("Ordered List", () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"), <ListOrdered className="w-4 h-4" />)}
        {tbBtn("Task List", () => editor.chain().focus().toggleTaskList().run(), editor.isActive("taskList"), <CheckSquare className="w-4 h-4" />)}

        <div className="w-px h-5 bg-border mx-1" />

        {tbBtn("Link", handleSetLink, editor.isActive("link"), <LinkIcon className="w-4 h-4" />)}
        {tbBtn("Image", handleInsertImage, undefined, <ImageIcon className="w-4 h-4" />)}
        {tbBtn("Table", handleInsertTable, undefined, <TableIcon className="w-4 h-4" />)}
        {tbBtn("Code Block", () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive("codeBlock"), <Code2 className="w-4 h-4" />)}
        <EmojiPicker onSelect={(emoji) => editor.chain().focus().insertContent(emoji).run()} />

        <div className="w-px h-5 bg-border mx-1" />

        {tbBtn("Blockquote", () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote"), <Quote className="w-4 h-4" />)}
        {tbBtn("Callout", () => editor.chain().focus().setCallout().run(), undefined, <AlertCircle className="w-4 h-4" />)}
        {tbBtn("Toggle Block", () => editor.chain().focus().setToggleBlock().run(), undefined, <ChevronsUpDown className="w-4 h-4" />)}
        {tbBtn("Divider", () => editor.chain().focus().setHorizontalRule().run(), undefined, <Minus className="w-4 h-4" />)}

        <div className="flex-1" />

        {tbBtn("Export Markdown", handleExportMarkdown, undefined, <Download className="w-4 h-4" />)}
        {onDuplicate && tbBtn("Duplicate", () => onDuplicate(note.id), undefined, <Copy className="w-4 h-4" />)}
        {tbBtn(note.starred ? "Unstar" : "Star", () => onToggleStar(note.id), note.starred, note.starred ? <StarOff className="w-4 h-4" /> : <Star className="w-4 h-4" />)}
        {tbBtn(note.pinned ? "Unpin" : "Pin", () => onTogglePin(note.id), note.pinned, note.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />)}
        {tbBtn(note.locked ? "Unlock note" : "Lock note", () => onToggleLock(note.id), note.locked, note.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />)}
        {tbBtn("Delete", () => onDelete(note.id), undefined, <Trash2 className="w-4 h-4 text-destructive" />)}
      </div>

      {/* Toolbar Row 2 */}
      <div className="px-8 py-1.5 flex items-center gap-0.5 border-b border-border">
        {tbBtn("Undo", () => editor.chain().focus().undo().run(), undefined, <Undo className="w-4 h-4" />)}
        {tbBtn("Redo", () => editor.chain().focus().redo().run(), undefined, <Redo className="w-4 h-4" />)}

        <div className="w-px h-5 bg-border mx-1" />

        {tbBtn(
          spellCheck ? "Disable spell check" : "Enable spell check",
          () => setSpellCheck(!spellCheck),
          spellCheck,
          <SpellCheck className="w-4 h-4" />
        )}
        <span className="text-xs text-muted-foreground ml-1">Spell check</span>
      </div>

      {/* Editor with Bubble Menu */}
      <div className="flex-1 overflow-y-auto px-8 py-4 tiptap-editor-wrapper" spellCheck={spellCheck}>
        <BubbleToolbar editor={editor} />
        <EditorContent editor={editor} spellCheck={spellCheck} />
        <KeyboardShortcuts />
      </div>

      {/* Character / Word Count Footer */}
      <div className="px-8 py-2 border-t border-border flex items-center gap-4 text-xs text-muted-foreground">
        <span>{charCount?.characters?.() ?? 0} characters</span>
        <span>{charCount?.words?.() ?? 0} words</span>
      </div>
    </div>
  );
}
