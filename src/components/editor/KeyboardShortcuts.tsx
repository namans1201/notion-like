import { useEffect, useState } from "react";
import { X } from "lucide-react";

const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl";

const shortcuts = [
  { category: "Text Formatting", items: [
    { keys: `${mod} + B`, action: "Bold" },
    { keys: `${mod} + I`, action: "Italic" },
    { keys: `${mod} + U`, action: "Underline" },
    { keys: `${mod} + Shift + X`, action: "Strikethrough" },
    { keys: `${mod} + E`, action: "Inline code" },
    { keys: `${mod} + Shift + H`, action: "Highlight" },
  ]},
  { category: "Blocks", items: [
    { keys: `${mod} + Alt + 1`, action: "Heading 1" },
    { keys: `${mod} + Alt + 2`, action: "Heading 2" },
    { keys: `${mod} + Alt + 3`, action: "Heading 3" },
    { keys: `${mod} + Shift + 7`, action: "Ordered list" },
    { keys: `${mod} + Shift + 8`, action: "Bullet list" },
    { keys: `${mod} + Shift + 9`, action: "Blockquote" },
    { keys: "/", action: "Slash commands" },
  ]},
  { category: "General", items: [
    { keys: `${mod} + Z`, action: "Undo" },
    { keys: `${mod} + Shift + Z`, action: "Redo" },
    { keys: `${mod} + A`, action: "Select all" },
    { keys: `${mod} + /`, action: "Toggle this panel" },
  ]},
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setOpen(false)}>
      <div
        className="bg-popover border border-border rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-foreground">Keyboard Shortcuts</h2>
          <button onClick={() => setOpen(false)} className="p-1 rounded-md hover:bg-muted text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
        {shortcuts.map((group) => (
          <div key={group.category} className="mb-5 last:mb-0">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {group.category}
            </h3>
            <div className="space-y-1">
              {group.items.map((s) => (
                <div key={s.action} className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted/50">
                  <span className="text-sm text-foreground">{s.action}</span>
                  <kbd className="text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="text-xs text-muted-foreground text-center mt-4">
          Press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs">{mod} + /</kbd> to close
        </p>
      </div>
    </div>
  );
}
