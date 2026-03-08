import { FileText, FolderOpen, Plus } from "lucide-react";
import type { Note, Folder } from "@/types/note";
import appIcon from "@/assets/app-icon.png";

interface HomeViewProps {
  folders: Folder[];
  allNotes: Note[];
  onSelectFolder: (id: string | null) => void;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
}

export default function HomeView({
  folders,
  allNotes,
  onSelectFolder,
  onSelectNote,
  onCreateNote,
}: HomeViewProps) {
  const unfiledNotes = allNotes.filter(n => !n.folderId);

  const stripHtml = (html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    tmp.querySelectorAll("p, br, div, li, h1, h2, h3, h4, h5, h6").forEach(el => {
      el.prepend(document.createTextNode("\n"));
    });
    return (tmp.textContent || tmp.innerText || "").trim();
  };

  return (
    <div className="flex-1 h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <img src={appIcon} alt="NoteCraft" className="w-8 h-8" />
          <h1 className="text-2xl font-serif font-bold text-foreground">NoteCraft</h1>
        </div>

        {/* Folders grid */}
        <section>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Folders</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {folders.map(folder => {
              const noteCount = allNotes.filter(n => n.folderId === folder.id).length;
              return (
                <button
                  key={folder.id}
                  onClick={() => onSelectFolder(folder.id)}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="w-4 h-4 rounded-sm flex-shrink-0" style={{ backgroundColor: folder.color }} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{folder.name}</p>
                    <p className="text-xs text-muted-foreground">{noteCount} note{noteCount !== 1 ? "s" : ""}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* All notes */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">All Notes</h2>
            <button
              onClick={onCreateNote}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New
            </button>
          </div>
          {allNotes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No notes yet. Create one!</p>
          ) : (
            <div className="space-y-1">
              {allNotes
                .sort((a, b) => {
                  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
                  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                })
                .map(note => {
                  const folder = note.folderId ? folders.find(f => f.id === note.folderId) : null;
                  return (
                    <button
                      key={note.id}
                      onClick={() => onSelectNote(note.id)}
                      className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors text-left"
                    >
                      <FileText className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium break-words">{note.title || "Untitled"}</p>
                        {!note.locked && (
                          <p className="text-xs text-muted-foreground break-words line-clamp-1">
                            {stripHtml(note.content).slice(0, 100) || "Empty note"}
                          </p>
                        )}
                      </div>
                      {folder && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: folder.color }} />
                          <span className="text-xs text-muted-foreground">{folder.name}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
