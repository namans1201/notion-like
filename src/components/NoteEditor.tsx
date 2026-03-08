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
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { common, createLowlight } from "lowlight";
import GlobalDragHandle from "tiptap-extension-global-drag-handle";
import { useEffect, useCallback, useRef, useState } from "react";
import type { Note } from "@/types/note";
import {
  Bold, Italic, Strikethrough, Code, List, ListOrdered, CheckSquare,
  Heading1, Heading2, Heading3, Quote, Minus, Highlighter, Undo, Redo,
  Pin, PinOff, Trash2, Lock, Unlock, Link as LinkIcon, Image as ImageIcon,
  Table as TableIcon, Code2, Download, Copy, AlertCircle, Star, StarOff,
  ChevronRight, X, Plus, ChevronsUpDown,
} from "lucide-react";
import { SlashCommands } from "./editor/SlashCommandMenu";
import { Callout } from "./editor/CalloutExtension";
import { ToggleBlock } from "./editor/ToggleExtension";
import BubbleToolbar from "./editor/BubbleToolbar";
import KeyboardShortcuts from "./editor/KeyboardShortcuts";
import ColorPicker from "./editor/ColorPicker";
import EmojiPicker from "./editor/EmojiPicker";

const lowlight = createLowlight(common);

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

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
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
      CodeBlockLowlight.configure({ lowlight }),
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
  }, [note.id]);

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
      (editor.chain().focus() as any).setImage({ src: url }).run();
    }
  }, [editor]);

  const handleInsertTable = useCallback(() => {
    if (!editor) return;
    (editor.chain().focus() as any).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  const handleAddTag = useCallback(() => {
    const tag = newTag.trim();
    if (tag) {
      onAddTag(note.id, tag);
      setNewTag("");
      setShowTagInput(false);
    }
  }, [newTag, note.id, onAddTag]);

  const ToolbarButton = ({
    onClick, active, children, title,
  }: {
    onClick: () => void; active?: boolean; children: React.ReactNode; title: string;
  }) => (
    <button
      type="button"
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

      {/* Toolbar */}
      <div className="px-8 py-2 flex items-center gap-0.5 flex-wrap border-b border-border">
        <ToolbarButton title="Bold" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")}>
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Code" onClick={() => {
          const { from, to } = editor.state.selection;
          const text = editor.state.doc.textBetween(from, to, "\n");
          if (text.includes("\n")) {
            editor.chain().focus().toggleCodeBlock().run();
          } else {
            editor.chain().focus().toggleCode().run();
          }
        }} active={editor.isActive("code") || editor.isActive("codeBlock")}>
          <Code className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Highlight" onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")}>
          <Highlighter className="w-4 h-4" />
        </ToolbarButton>
        <ColorPicker editor={editor} />

        <div className="w-px h-5 bg-border mx-1" />

        <ToolbarButton title="Heading 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })}>
          <Heading1 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Heading 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}>
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Heading 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}>
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-border mx-1" />

        <ToolbarButton title="Bullet List" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Ordered List" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}>
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Task List" onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive("taskList")}>
          <CheckSquare className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-border mx-1" />

        <ToolbarButton title="Link" onClick={handleSetLink} active={editor.isActive("link")}>
          <LinkIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Image" onClick={handleInsertImage}>
          <ImageIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Table" onClick={handleInsertTable}>
          <TableIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Code Block" onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")}>
          <Code2 className="w-4 h-4" />
        </ToolbarButton>
        <EmojiPicker onSelect={(emoji) => editor.chain().focus().insertContent(emoji).run()} />

        <div className="w-px h-5 bg-border mx-1" />

        <ToolbarButton title="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}>
          <Quote className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Callout" onClick={() => (editor.chain().focus() as any).setCallout().run()}>
          <AlertCircle className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Toggle Block" onClick={() => (editor.chain().focus() as any).setToggleBlock().run()}>
          <ChevronsUpDown className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-border mx-1" />

        <ToolbarButton title="Undo" onClick={() => editor.chain().focus().undo().run()}>
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Redo" onClick={() => editor.chain().focus().redo().run()}>
          <Redo className="w-4 h-4" />
        </ToolbarButton>

        <div className="flex-1" />

        <ToolbarButton title="Export Markdown" onClick={handleExportMarkdown}>
          <Download className="w-4 h-4" />
        </ToolbarButton>
        {onDuplicate && (
          <ToolbarButton title="Duplicate" onClick={() => onDuplicate(note.id)}>
            <Copy className="w-4 h-4" />
          </ToolbarButton>
        )}
        <ToolbarButton title={note.starred ? "Unstar" : "Star"} onClick={() => onToggleStar(note.id)} active={note.starred}>
          {note.starred ? <StarOff className="w-4 h-4" /> : <Star className="w-4 h-4" />}
        </ToolbarButton>
        <ToolbarButton title={note.pinned ? "Unpin" : "Pin"} onClick={() => onTogglePin(note.id)} active={note.pinned}>
          {note.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
        </ToolbarButton>
        <ToolbarButton title={note.locked ? "Unlock note" : "Lock note"} onClick={() => onToggleLock(note.id)} active={note.locked}>
          {note.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        </ToolbarButton>
        <ToolbarButton title="Delete" onClick={() => onDelete(note.id)}>
          <Trash2 className="w-4 h-4 text-destructive" />
        </ToolbarButton>
      </div>

      {/* Editor with Bubble Menu */}
      <div className="flex-1 overflow-y-auto px-8 py-4 tiptap-editor-wrapper">
        <BubbleToolbar editor={editor} />
        <EditorContent editor={editor} />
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
