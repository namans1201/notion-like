import { useState } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { SmilePlus } from "lucide-react";

const EMOJI_CATEGORIES = [
  {
    label: "Smileys",
    emojis: ["😀", "😂", "🥹", "😍", "🤔", "😎", "🥳", "😢", "😡", "🤯", "🫡", "🤗"],
  },
  {
    label: "Gestures",
    emojis: ["👍", "👎", "👏", "🙌", "🤝", "✌️", "🤞", "💪", "🫶", "👋", "🖐️", "✋"],
  },
  {
    label: "Objects",
    emojis: ["📝", "💡", "🎯", "🔥", "⭐", "📌", "🚀", "💎", "🎨", "📚", "✅", "❤️"],
  },
  {
    label: "Symbols",
    emojis: ["✨", "💫", "⚡", "🔔", "📢", "💬", "🏷️", "📎", "🔗", "⚙️", "🔒", "🔑"],
  },
  {
    label: "Nature",
    emojis: ["🌟", "🌈", "☀️", "🌙", "🌸", "🍀", "🌊", "🦋", "🐝", "🌺", "🍃", "🌻"],
  },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

export default function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Insert emoji"
          className="p-1.5 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <SmilePlus className="w-4 h-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        {EMOJI_CATEGORIES.map((cat) => (
          <div key={cat.label} className="mb-2">
            <p className="text-xs font-medium text-muted-foreground mb-1">{cat.label}</p>
            <div className="grid grid-cols-6 gap-0.5">
              {cat.emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onSelect(emoji);
                    setOpen(false);
                  }}
                  className="text-lg p-1 rounded hover:bg-muted transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
