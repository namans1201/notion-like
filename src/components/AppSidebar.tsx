import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Search,
  Plus,
  FileText,
  Trash2,
  Pin,
  Pencil,
  Check,
  X,
  Lock,
  Palette,
} from "lucide-react";
import type { Note, Folder } from "@/types/note";
import { useState, useCallback } from "react";
import appIcon from "@/assets/app-icon.png";

const FOLDER_COLORS = [
  "hsl(210 50% 75%)",
  "hsl(140 35% 65%)",
  "hsl(25 55% 60%)",
  "hsl(350 50% 65%)",
  "hsl(270 40% 70%)",
  "hsl(45 60% 60%)",
  "hsl(180 40% 60%)",
  "hsl(330 45% 70%)",
  "hsl(200 60% 55%)",
  "hsl(100 35% 60%)",
  "hsl(0 0% 55%)",
  "hsl(15 70% 55%)",
];

interface AppSidebarProps {
  notes: Note[];
  allNotes: Note[];
  folders: Folder[];
  activeNoteId: string | null;
  activeFolderId: string | null;
  searchQuery: string;
  allNotesCount: number;
  showTrash: boolean;
  trashCount: number;
  isHome: boolean;
  onSelectNote: (id: string) => void;
  onSelectFolder: (id: string | null) => void;
  onSearch: (query: string) => void;
  onCreateNote: () => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (id: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onChangeFolderColor: (id: string, color: string) => void;
  onShowTrash: (show: boolean) => void;
  onGoHome: () => void;
  onMoveNote: (noteId: string, folderId: string | null) => void;
}

export default function AppSidebar({
  notes,
  allNotes,
  folders,
  activeNoteId,
  activeFolderId,
  searchQuery,
  allNotesCount,
  showTrash,
  trashCount,
  isHome,
  onSelectNote,
  onSelectFolder,
  onSearch,
  onCreateNote,
  onCreateFolder,
  onDeleteFolder,
  onRenameFolder,
  onChangeFolderColor,
  onShowTrash,
  onGoHome,
  onMoveNote,
}: AppSidebarProps) {
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [colorPickerFolderId, setColorPickerFolderId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, noteId: string) => {
    e.dataTransfer.setData("text/plain", noteId);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, folderId: string | null) => {
    e.preventDefault();
    const noteId = e.dataTransfer.getData("text/plain");
    if (noteId) onMoveNote(noteId, folderId);
    setDragOverTarget(null);
  }, [onMoveNote]);

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      onCreateFolder(newFolderName.trim());
      setNewFolderName("");
      setIsCreatingFolder(false);
    }
  };

  const handleRenameFolder = (id: string) => {
    if (editingName.trim()) {
      onRenameFolder(id, editingName.trim());
      setEditingFolderId(null);
    }
  };

  const stripHtml = (html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    // Walk block elements and insert newlines so text doesn't merge
    tmp.querySelectorAll("p, br, div, li, h1, h2, h3, h4, h5, h6").forEach(el => {
      el.prepend(document.createTextNode("\n"));
    });
    return (tmp.textContent || tmp.innerText || "").trim();
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="p-4">
        {/* Logo / Home button */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2 mb-4 hover:opacity-80 transition-opacity"
          title="Home"
        >
          <img src={appIcon} alt="NoteCraft" className="w-6 h-6" />
          <span className="text-lg font-bold font-serif group-data-[collapsible=icon]:hidden">
            NoteCraft
          </span>
        </button>

        {/* Search */}
        <div className="relative group-data-[collapsible=icon]:hidden">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* New Note Button */}
        <div className="px-4 mb-2 group-data-[collapsible=icon]:px-2">
          <button
            onClick={onCreateNote}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
          >
            <Plus className="w-4 h-4" />
            <span className="group-data-[collapsible=icon]:hidden">New Note</span>
          </button>
        </div>

        {/* Notes List — above folders */}
        <SidebarGroup>
          <SidebarGroupLabel>Notes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {notes.length === 0 && (
                <p className="px-4 py-8 text-sm text-muted-foreground text-center group-data-[collapsible=icon]:hidden">
                  {searchQuery ? "No matching notes" : "No notes yet. Create one!"}
                </p>
              )}
              {notes.map((note) => (
                <SidebarMenuItem key={note.id}>
                  <SidebarMenuButton
                    draggable
                    onDragStart={(e) => handleDragStart(e, note.id)}
                    onClick={() => { onShowTrash(false); onSelectNote(note.id); }}
                    className={`flex-col items-start h-auto py-2.5 cursor-grab active:cursor-grabbing ${
                      activeNoteId === note.id && !showTrash ? "bg-muted text-foreground" : ""
                    }`}
                  >
                    <div className="flex items-center gap-1.5 w-full">
                      {note.pinned && <Pin className="w-3 h-3 text-accent flex-shrink-0" />}
                      {note.locked && <Lock className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
                      <span className="font-medium text-sm break-words line-clamp-2 group-data-[collapsible=icon]:hidden">
                        {note.title || "Untitled"}
                      </span>
                      <FileText className="w-4 h-4 hidden group-data-[collapsible=icon]:block" />
                    </div>
                    {!note.locked && (
                      <p className="text-xs text-muted-foreground break-words line-clamp-2 w-full whitespace-pre-line group-data-[collapsible=icon]:hidden">
                        {stripHtml(note.content).slice(0, 80) || "Empty note"}
                      </p>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* All Notes — shows every note */}
        <div className="px-4 group-data-[collapsible=icon]:px-2">
          <button
            onClick={() => { onShowTrash(false); onSelectFolder("__all__"); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2 ${
              activeFolderId === "__all__" && !isHome && !showTrash
                ? "bg-muted text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span className="group-data-[collapsible=icon]:hidden">
              All Notes
              <span className="ml-1 text-xs text-muted-foreground">({allNotes.length})</span>
            </span>
          </button>
        </div>

        {/* Folders */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel>Folders</SidebarGroupLabel>
            <button
              onClick={() => setIsCreatingFolder(true)}
              className="p-1 rounded hover:bg-muted text-muted-foreground group-data-[collapsible=icon]:hidden"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>

              {/* Uncategorized — fixed folder for unfiled notes */}
              <SidebarMenuItem
                onDragOver={handleDragOver}
                onDragEnter={() => setDragOverTarget("__uncategorized__")}
                onDragLeave={() => setDragOverTarget(null)}
                onDrop={(e) => handleDrop(e, null)}
              >
                <SidebarMenuButton
                  onClick={() => { onShowTrash(false); onSelectFolder(null); }}
                  className={`group/folder transition-all ${
                    dragOverTarget === "__uncategorized__"
                      ? "bg-primary/10 ring-2 ring-primary/50"
                      : activeFolderId === null && !isHome && !showTrash
                        ? "bg-muted text-foreground font-medium"
                        : ""
                  }`}
                >
                  <div className="w-3 h-3 rounded-sm flex-shrink-0 bg-foreground" />
                  <span className="flex-1 group-data-[collapsible=icon]:hidden">
                    Uncategorized
                    <span className="ml-1 text-xs text-muted-foreground">({allNotesCount})</span>
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {folders.map((folder) => (
                <SidebarMenuItem
                  key={folder.id}
                  onDragOver={handleDragOver}
                  onDragEnter={() => setDragOverTarget(folder.id)}
                  onDragLeave={() => setDragOverTarget(null)}
                  onDrop={(e) => handleDrop(e, folder.id)}
                >
                  {editingFolderId === folder.id ? (
                    <div className="flex items-center gap-1 px-2 py-1 group-data-[collapsible=icon]:hidden min-w-0">
                      <input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleRenameFolder(folder.id)}
                        className="min-w-0 flex-1 text-sm px-2 py-1 rounded border border-input bg-background"
                        autoFocus
                      />
                      <button onClick={() => handleRenameFolder(folder.id)} className="p-1 text-accent">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditingFolderId(null)} className="p-1 text-muted-foreground">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <SidebarMenuButton
                        onClick={() => { onShowTrash(false); onSelectFolder(folder.id); }}
                        className={`group/folder transition-all ${
                          dragOverTarget === folder.id
                            ? "bg-primary/10 ring-2 ring-primary/50"
                            : activeFolderId === folder.id && !showTrash
                              ? "bg-muted text-foreground font-medium"
                              : ""
                        }`}
                      >
                        <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: folder.color }} />
                        <span className="flex-1 group-data-[collapsible=icon]:hidden">
                          {folder.name}
                          <span className="ml-1 text-xs text-muted-foreground">({allNotes.filter(n => n.folderId === folder.id).length})</span>
                        </span>
                        <div className="hidden group-hover/folder:flex items-center gap-0.5 group-data-[collapsible=icon]:hidden">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingFolderId(folder.id);
                              setEditingName(folder.name);
                            }}
                            className="p-0.5 rounded hover:bg-background"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setColorPickerFolderId(colorPickerFolderId === folder.id ? null : folder.id);
                            }}
                            className="p-0.5 rounded hover:bg-background"
                          >
                            <Palette className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteFolder(folder.id);
                            }}
                            className="p-0.5 rounded hover:bg-background text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </SidebarMenuButton>
                      {colorPickerFolderId === folder.id && (
                        <div className="flex flex-wrap gap-1.5 px-3 py-2 bg-muted/50 rounded-md mx-1 mb-1">
                          {FOLDER_COLORS.map((color) => (
                            <button
                              key={color}
                              onClick={() => {
                                onChangeFolderColor(folder.id, color);
                                setColorPickerFolderId(null);
                              }}
                              className={`w-5 h-5 rounded-full transition-transform hover:scale-125 ${
                                folder.color === color ? "ring-2 ring-ring ring-offset-1 ring-offset-background" : ""
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </SidebarMenuItem>
              ))}

              {isCreatingFolder && (
                <div className="flex items-center gap-1 px-2 py-1 group-data-[collapsible=icon]:hidden min-w-0">
                  <input
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
                    placeholder="Folder name"
                    className="min-w-0 flex-1 text-sm px-2 py-1 rounded border border-input bg-background"
                    autoFocus
                  />
                  <button onClick={handleCreateFolder} className="p-1 text-accent">
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setIsCreatingFolder(false)} className="p-1 text-muted-foreground">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:p-2">
        <button
          onClick={() => { onShowTrash(true); }}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2 ${
            showTrash ? "bg-muted text-foreground font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span className="group-data-[collapsible=icon]:hidden">
            Trash
            {trashCount > 0 && (
              <span className="ml-1 text-xs text-muted-foreground">({trashCount})</span>
            )}
          </span>
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
