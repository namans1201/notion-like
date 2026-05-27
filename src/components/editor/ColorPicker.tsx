import { useState, useRef } from "react";
import type { Editor } from "@tiptap/core";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Palette } from "lucide-react";

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Red", value: "hsl(0, 72%, 51%)" },
  { label: "Orange", value: "hsl(25, 95%, 53%)" },
  { label: "Yellow", value: "hsl(45, 93%, 47%)" },
  { label: "Green", value: "hsl(142, 71%, 45%)" },
  { label: "Blue", value: "hsl(217, 91%, 60%)" },
  { label: "Purple", value: "hsl(263, 70%, 50%)" },
  { label: "Pink", value: "hsl(330, 81%, 60%)" },
  { label: "Gray", value: "hsl(0, 0%, 55%)" },
];

interface ColorPickerProps {
  editor: Editor;
}

export default function ColorPicker({ editor }: ColorPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Text color"
          className="p-1.5 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Palette className="w-4 h-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-40 p-2" align="start">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground mb-2">Text Color</p>
          {TEXT_COLORS.map((color) => (
            <button
              key={color.label}
              onClick={() => {
                if (color.value) {
                  editor.chain().focus().setColor(color.value).run();
                } else {
                  editor.chain().focus().unsetColor().run();
                }
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-muted transition-colors"
            >
              <div
                className="w-4 h-4 rounded-full border border-border"
                style={{ backgroundColor: color.value || "currentColor" }}
              />
              <span>{color.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
