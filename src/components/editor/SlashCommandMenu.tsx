import { useState, useEffect, useRef } from "react";
import { Editor, Range, Extension } from "@tiptap/core";
import { createRoot, Root } from "react-dom/client";
import Suggestion from "@tiptap/suggestion";
import type { SuggestionKeyDownProps, SuggestionProps } from "@tiptap/suggestion";
import {
  Heading1, Heading2, Heading3, List, ListOrdered, CheckSquare,
  Quote, Minus, Code2, Image, Table, AlertCircle, Type,
} from "lucide-react";
import { createPortal } from "react-dom";

interface CommandItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  command: (editor: Editor, range: Range) => void;
}

const commands: CommandItem[] = [
  {
    title: "Text",
    description: "Plain text block",
    icon: <Type className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    title: "Heading 1",
    description: "Large heading",
    icon: <Heading1 className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run(),
  },
  {
    title: "Heading 2",
    description: "Medium heading",
    icon: <Heading2 className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run(),
  },
  {
    title: "Heading 3",
    description: "Small heading",
    icon: <Heading3 className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run(),
  },
  {
    title: "Bullet List",
    description: "Unordered list",
    icon: <List className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: "Numbered List",
    description: "Ordered list",
    icon: <ListOrdered className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: "Task List",
    description: "Checklist with checkboxes",
    icon: <CheckSquare className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).toggleTaskList().run(),
  },
  {
    title: "Blockquote",
    description: "Quote block",
    icon: <Quote className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: "Code Block",
    description: "Code with syntax highlighting",
    icon: <Code2 className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: "Image",
    description: "Embed an image from URL",
    icon: <Image className="w-4 h-4" />,
    command: (editor, range) => {
      const url = window.prompt("Enter image URL:");
      if (url) {
        editor.chain().focus().deleteRange(range).setImage({ src: url }).run();
      }
    },
  },
  {
    title: "Table",
    description: "Insert a table",
    icon: <Table className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    title: "Divider",
    description: "Horizontal line",
    icon: <Minus className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
  {
    title: "Callout",
    description: "Info callout block",
    icon: <AlertCircle className="w-4 h-4" />,
    command: (editor, range) => editor.chain().focus().deleteRange(range).setCallout().run(),
  },
];

type CommandSuggestionProps = SuggestionProps<CommandItem, CommandItem>;

function CommandList({
  items,
  command,
  clientRect,
}: {
  items: CommandItem[];
  command: (item: CommandItem) => void;
  clientRect?: (() => DOMRect | null) | null;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (items.length === 0) return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + items.length) % items.length);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % items.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (items[selectedIndex]) command(items[selectedIndex]);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [items, selectedIndex, command]);

  const rect = clientRect?.();
  if (!rect || items.length === 0) return null;

  return createPortal(
    <div
      ref={menuRef}
      className="fixed z-50 w-56 max-h-72 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{ top: rect.bottom + 4, left: rect.left }}
    >
      {items.map((item, i) => (
        <button
          key={item.title}
          onClick={() => command(item)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left text-sm transition-colors ${
            i === selectedIndex ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted"
          }`}
        >
          <span className="text-muted-foreground">{item.icon}</span>
          <div>
            <div className="font-medium">{item.title}</div>
            <div className="text-xs text-muted-foreground">{item.description}</div>
          </div>
        </button>
      ))}
    </div>,
    document.body
  );
}

export const SlashCommands = Extension.create({
  name: "slashCommands",
  addOptions() {
    return {
      suggestion: {
        char: "/",
        command: ({ editor, range, props }: { editor: Editor; range: Range; props: CommandItem }) => {
          props.command(editor, range);
        },
        items: ({ query }: { query: string }) => {
          return commands.filter((item) =>
            item.title.toLowerCase().includes(query.toLowerCase())
          );
        },
        render: () => {
          let container: HTMLDivElement | null = null;
          let reactRoot: Root | null = null;

          return {
            onStart: (props: CommandSuggestionProps) => {
              container = document.createElement("div");
              document.body.appendChild(container);
              reactRoot = createRoot(container);
              reactRoot.render(
                <CommandList
                  items={props.items}
                  command={props.command}
                  clientRect={props.clientRect}
                />
              );
            },
            onUpdate: (props: CommandSuggestionProps) => {
              if (reactRoot) {
                reactRoot.render(
                  <CommandList
                    items={props.items}
                    command={props.command}
                    clientRect={props.clientRect}
                  />
                );
              }
            },
            onKeyDown: (props: SuggestionKeyDownProps) => {
              if (props.event.key === "Escape") {
                if (reactRoot) reactRoot.unmount();
                if (container) container.remove();
                reactRoot = null;
                container = null;
                return true;
              }
              return ["ArrowUp", "ArrowDown", "Enter"].includes(props.event.key);
            },
            onExit: () => {
              if (reactRoot) reactRoot.unmount();
              if (container) container.remove();
              reactRoot = null;
              container = null;
            },
          };
        },
      },
    };
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});
