import { Trash2, RotateCcw, X, FolderOpen, FileText } from "lucide-react";
import type { Note, Folder } from "@/types/note";

interface TrashViewProps {
  trashedNotes: Note[];
  trashedFolders: Folder[];
  onRestoreNote: (id: string) => void;
  onRestoreFolder: (id: string) => void;
  onPermanentlyDeleteNote: (id: string) => void;
  onPermanentlyDeleteFolder: (id: string) => void;
  onEmptyTrash: () => void;
}

export default function TrashView({
  trashedNotes,
  trashedFolders,
  onRestoreNote,
  onRestoreFolder,
  onPermanentlyDeleteNote,
  onPermanentlyDeleteFolder,
  onEmptyTrash,
}: TrashViewProps) {
  const isEmpty = trashedNotes.length === 0 && trashedFolders.length === 0;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-serif font-bold">Trash</h2>
        </div>
        {!isEmpty && (
          <button
            onClick={onEmptyTrash}
            className="text-xs px-3 py-1.5 rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
          >
            Empty Trash
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
            <Trash2 className="w-10 h-10 opacity-30" />
            <p className="text-sm">Trash is empty</p>
          </div>
        )}

        {trashedFolders.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium px-2 py-1">Folders</p>
            {trashedFolders.map(folder => (
              <div
                key={folder.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 group"
              >
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: folder.color }} />
                <FolderOpen className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm flex-1 break-words">{folder.name}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onRestoreFolder(folder.id)}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                    title="Restore folder & its notes"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onPermanentlyDeleteFolder(folder.id)}
                    className="p-1 rounded hover:bg-muted text-destructive"
                    title="Delete permanently"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {trashedNotes.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium px-2 py-1">Notes</p>
            {trashedNotes.map(note => (
              <div
                key={note.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 group"
              >
                <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm flex-1 break-words">{note.title || "Untitled"}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onRestoreNote(note.id)}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                    title="Restore note"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onPermanentlyDeleteNote(note.id)}
                    className="p-1 rounded hover:bg-muted text-destructive"
                    title="Delete permanently"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
