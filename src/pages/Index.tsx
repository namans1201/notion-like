import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/AppSidebar";
import NoteEditor from "@/components/NoteEditor";
import { useNotes } from "@/hooks/useNotes";
import { StickyNote, FileText, Moon, Sun, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("notecraft-theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("notecraft-theme", dark ? "dark" : "light");
  }, [dark]);

  const {
    notes,
    allNotes,
    folders,
    activeNote,
    activeNoteId,
    activeFolderId,
    searchQuery,
    setActiveNoteId,
    setActiveFolderId,
    setSearchQuery,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    createFolder,
    deleteFolder,
    renameFolder,
  } = useNotes();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar
          notes={notes}
          folders={folders}
          activeNoteId={activeNoteId}
          activeFolderId={activeFolderId}
          searchQuery={searchQuery}
          allNotesCount={allNotes.length}
          onSelectNote={setActiveNoteId}
          onSelectFolder={setActiveFolderId}
          onSearch={setSearchQuery}
          onCreateNote={() => createNote()}
          onCreateFolder={createFolder}
          onDeleteFolder={deleteFolder}
          onRenameFolder={renameFolder}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="h-12 flex items-center border-b border-border px-4 shrink-0">
            <SidebarTrigger className="mr-3" />
            <span className="text-sm text-muted-foreground flex-1">
              {activeFolderId
                ? folders.find((f) => f.id === activeFolderId)?.name ?? "All Notes"
                : "All Notes"}
            </span>
            <button
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title={dark ? "Light mode" : "Dark mode"}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("notecraft-auth");
                navigate("/login");
              }}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Lock & logout"
            >
              <Lock className="w-4 h-4" />
            </button>
          </header>

          {/* Editor area */}
          <main className="flex-1 overflow-hidden">
            {activeNote ? (
              <NoteEditor
                key={activeNote.id}
                note={activeNote}
                onUpdate={updateNote}
                onDelete={deleteNote}
                onTogglePin={togglePin}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                  <StickyNote className="w-8 h-8" />
                </div>
                <div className="text-center space-y-2">
                  <h2 className="text-xl font-serif font-bold text-foreground">NoteCraft</h2>
                  <p className="text-sm max-w-sm">
                    Select a note from the sidebar or create a new one to start writing.
                  </p>
                </div>
                <button
                  onClick={() => createNote()}
                  className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  New Note
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;
