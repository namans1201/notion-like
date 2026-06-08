import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/AppSidebar";
import NoteEditor from "@/components/NoteEditor";
import TrashView from "@/components/TrashView";
import HomeView from "@/components/HomeView";
import { useNotes } from "@/hooks/useNotes";
import { FileText, Moon, Sun, Lock, Wrench, Plus } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PasscodeSettings, PasscodePrompt } from "@/components/PasscodeDialog";
const appIcon = "/app-icon.png";

const Index = () => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("notecraft-theme") === "dark");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [passcodePromptOpen, setPasscodePromptOpen] = useState(false);
  const [pendingNoteId, setPendingNoteId] = useState<string | null>(null);
  const [unlockedNotes, setUnlockedNotes] = useState<Set<string>>(new Set());

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("notecraft-theme", dark ? "dark" : "light");
  }, [dark]);

  const {
    notes, allNotes, unfiledCount, folders, activeNote, activeNoteId, activeFolderId,
    searchQuery, showTrash, isHome, showStarred, filterTag, allTags,
    trashedNotes, trashedFolders,
    setActiveNoteId, setActiveFolderId, setSearchQuery, setShowTrash,
    setShowStarred, setFilterTag,
    goHome, createNote, createNoteFromTemplate, updateNote, deleteNote,
    togglePin, toggleLock, toggleStar, addTag, removeTag,
    createFolder, deleteFolder, renameFolder, changeFolderColor,
    restoreNote, restoreFolder, permanentlyDeleteNote, permanentlyDeleteFolder,
    emptyTrash, moveNote, duplicateNote,
  } = useNotes();

  const handleSelectNote = useCallback((id: string) => {
    const note = allNotes.find(n => n.id === id);
    if (note?.locked && !unlockedNotes.has(id)) {
      setPendingNoteId(id);
      setPasscodePromptOpen(true);
    } else {
      setActiveNoteId(id);
      setShowTrash(false);
    }
  }, [allNotes, unlockedNotes, setActiveNoteId, setShowTrash]);

  const handlePasscodeSuccess = useCallback(() => {
    if (pendingNoteId) {
      setUnlockedNotes(prev => new Set(prev).add(pendingNoteId));
      setActiveNoteId(pendingNoteId);
      setShowTrash(false);
      setPendingNoteId(null);
    }
  }, [pendingNoteId, setActiveNoteId, setShowTrash]);

  const handleToggleLock = useCallback((id: string) => {
    const note = allNotes.find(n => n.id === id);
    if (!note) return;

    toggleLock(id);
    if (note?.locked) {
      setUnlockedNotes(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } else {
      setActiveNoteId(null);
      setUnlockedNotes(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [allNotes, setActiveNoteId, toggleLock]);

  const handleDuplicate = useCallback((id: string) => {
    const duplicate = duplicateNote(id);
    if (!duplicate) return;

    if (duplicate.locked) {
      setPendingNoteId(duplicate.id);
      setPasscodePromptOpen(true);
    } else {
      setActiveNoteId(duplicate.id);
      setShowTrash(false);
    }
  }, [duplicateNote, setActiveNoteId, setShowTrash]);

  const trashCount = trashedNotes.length + trashedFolders.length;

  const headerTitle = showTrash
    ? "Trash"
    : isHome
      ? "Home"
      : activeFolderId === "__all__"
        ? "All Notes"
        : activeFolderId === "__unfiled__"
          ? "Uncategorized"
          : folders.find(f => f.id === activeFolderId)?.name ?? "Notes";

  const activeFolderName = activeNote?.folderId
    ? folders.find(f => f.id === activeNote.folderId)?.name
    : undefined;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar
          notes={notes}
          allNotes={allNotes}
          folders={folders}
          activeNoteId={activeNoteId}
          activeFolderId={activeFolderId === "__unfiled__" ? null : activeFolderId === "__all__" ? "__all__" : activeFolderId}
          searchQuery={searchQuery}
          allNotesCount={unfiledCount}
          showTrash={showTrash}
          trashCount={trashCount}
          isHome={isHome}
          showStarred={showStarred}
          filterTag={filterTag}
          allTags={allTags}
          onSelectNote={handleSelectNote}
          onSelectFolder={setActiveFolderId}
          onSearch={setSearchQuery}
          onCreateNote={() => createNote()}
          onCreateNoteFromTemplate={createNoteFromTemplate}
          onCreateFolder={createFolder}
          onDeleteFolder={deleteFolder}
          onRenameFolder={renameFolder}
          onChangeFolderColor={changeFolderColor}
          onShowTrash={setShowTrash}
          onGoHome={goHome}
          onMoveNote={moveNote}
          onToggleStarred={() => setShowStarred(!showStarred)}
          onSetFilterTag={setFilterTag}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center border-b border-border px-4 shrink-0">
            <SidebarTrigger className="mr-3" />
            <span className="text-sm text-muted-foreground flex-1">
              {headerTitle}
              {showStarred && " · ⭐ Starred"}
              {filterTag && ` · #${filterTag}`}
            </span>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Settings"
            >
              <Wrench className="w-4 h-4" />
            </button>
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

          <main className="flex-1 overflow-hidden relative">
            {showTrash ? (
              <TrashView
                trashedNotes={trashedNotes}
                trashedFolders={trashedFolders}
                onRestoreNote={restoreNote}
                onRestoreFolder={restoreFolder}
                onPermanentlyDeleteNote={permanentlyDeleteNote}
                onPermanentlyDeleteFolder={permanentlyDeleteFolder}
                onEmptyTrash={emptyTrash}
              />
            ) : activeNote ? (
              <NoteEditor
                key={activeNote.id}
                note={activeNote}
                folderName={activeFolderName}
                onUpdate={updateNote}
                onDelete={deleteNote}
                onTogglePin={togglePin}
                onToggleLock={handleToggleLock}
                onToggleStar={toggleStar}
                onDuplicate={handleDuplicate}
                onAddTag={addTag}
                onRemoveTag={removeTag}
              />
            ) : isHome && !activeNoteId ? (
              <HomeView
                folders={folders}
                allNotes={allNotes}
                onSelectFolder={setActiveFolderId}
                onSelectNote={handleSelectNote}
                onCreateNote={() => createNote()}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
                <img src={appIcon} alt="NoteCraft" className="w-12 h-12 dark:invert" />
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

            {/* Floating create note button */}
            {!showTrash && (
              <button
                onClick={() => createNote()}
                className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center z-10"
                title="New Note"
              >
                <Plus className="w-5 h-5" />
              </button>
            )}
          </main>
        </div>
      </div>

      <PasscodeSettings open={settingsOpen} onOpenChange={setSettingsOpen} />
      <PasscodePrompt
        open={passcodePromptOpen}
        onOpenChange={(open) => {
          setPasscodePromptOpen(open);
          if (!open) setPendingNoteId(null);
        }}
        onSuccess={handlePasscodeSuccess}
      />
    </SidebarProvider>
  );
};

export default Index;
