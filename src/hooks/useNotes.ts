import { useState, useEffect, useCallback } from "react";
import type { Note, Folder } from "@/types/note";

const NOTES_KEY = "notecraft-notes";
const FOLDERS_KEY = "notecraft-folders";

const generateId = () => crypto.randomUUID();

const defaultFolders: Folder[] = [
  { id: "ideas", name: "Ideas", color: "hsl(210 50% 75%)", createdAt: new Date().toISOString() },
  { id: "drafts", name: "Drafts", color: "hsl(140 20% 70%)", createdAt: new Date().toISOString() },
  { id: "archive", name: "Archive", color: "hsl(25 35% 60%)", createdAt: new Date().toISOString() },
];

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage(NOTES_KEY, []));
  const [folders, setFolders] = useState<Folder[]>(() => loadFromStorage(FOLDERS_KEY, defaultFolders));
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>("__unfiled__");
  const [searchQuery, setSearchQuery] = useState("");
  const [showTrash, setShowTrash] = useState(false);
  const [isHome, setIsHome] = useState(true);
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [showStarred, setShowStarred] = useState(false);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  }, [folders]);

  const createNote = useCallback((folderId: string | null = null) => {
    // When on home or unfiled, create note without folder
    const resolvedFolderId = folderId ?? (activeFolderId && activeFolderId !== "__unfiled__" ? activeFolderId : null);
    const note: Note = {
      id: generateId(),
      title: "Untitled",
      content: "",
      folderId: resolvedFolderId,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pinned: false,
      locked: false,
    };
    setNotes(prev => [note, ...prev]);
    setActiveNoteId(note.id);
    return note;
  }, [activeFolderId]);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      )
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id ? { ...n, deleted: true, deletedAt: new Date().toISOString() } : n
      )
    );
    if (activeNoteId === id) setActiveNoteId(null);
  }, [activeNoteId]);

  const togglePin = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }, []);

  const toggleLock = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, locked: !n.locked } : n))
    );
  }, []);

  const toggleStar = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, starred: !n.starred } : n))
    );
  }, []);

  const addTag = useCallback((id: string, tag: string) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id && !n.tags.includes(tag)
          ? { ...n, tags: [...n.tags, tag], updatedAt: new Date().toISOString() }
          : n
      )
    );
  }, []);

  const removeTag = useCallback((id: string, tag: string) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id
          ? { ...n, tags: n.tags.filter(t => t !== tag), updatedAt: new Date().toISOString() }
          : n
      )
    );
  }, []);

  const createNoteFromTemplate = useCallback((title: string, content: string, folderId: string | null = null) => {
    const resolvedFolderId = folderId ?? (activeFolderId && activeFolderId !== "__unfiled__" ? activeFolderId : null);
    const note: Note = {
      id: generateId(),
      title,
      content,
      folderId: resolvedFolderId,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pinned: false,
      locked: false,
    };
    setNotes(prev => [note, ...prev]);
    setActiveNoteId(note.id);
    return note;
  }, [activeFolderId]);

  const createFolder = useCallback((name: string) => {
    const folder: Folder = {
      id: generateId(),
      name,
      color: `hsl(${Math.floor(Math.random() * 360)} 30% 65%)`,
      createdAt: new Date().toISOString(),
    };
    setFolders(prev => [...prev, folder]);
    return folder;
  }, []);

  const deleteFolder = useCallback((id: string) => {
    const now = new Date().toISOString();
    setFolders(prev =>
      prev.map(f => (f.id === id ? { ...f, deleted: true, deletedAt: now } : f))
    );
    setNotes(prev =>
      prev.map(n =>
        n.folderId === id && !n.deleted ? { ...n, deleted: true, deletedAt: now } : n
      )
    );
    if (activeFolderId === id) {
      setActiveFolderId("__unfiled__");
      setIsHome(false);
    }
  }, [activeFolderId]);

  const renameFolder = useCallback((id: string, name: string) => {
    setFolders(prev => prev.map(f => (f.id === id ? { ...f, name } : f)));
  }, []);

  const moveNote = useCallback((noteId: string, folderId: string | null) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === noteId ? { ...n, folderId, updatedAt: new Date().toISOString() } : n
      )
    );
  }, []);

  const duplicateNote = useCallback((id: string) => {
    const original = notes.find(n => n.id === id);
    if (!original) return null;
    const dup: Note = {
      ...original,
      id: generateId(),
      title: `${original.title} (copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pinned: false,
      deleted: false,
      deletedAt: undefined,
    };
    setNotes(prev => [dup, ...prev]);
    setActiveNoteId(dup.id);
    return dup;
  }, [notes]);

  const changeFolderColor = useCallback((id: string, color: string) => {
    setFolders(prev => prev.map(f => (f.id === id ? { ...f, color } : f)));
  }, []);

  const restoreNote = useCallback((id: string) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    if (note.folderId) {
      setFolders(prev =>
        prev.map(f =>
          f.id === note.folderId && f.deleted
            ? { ...f, deleted: false, deletedAt: undefined }
            : f
        )
      );
    }
    setNotes(prev =>
      prev.map(n =>
        n.id === id ? { ...n, deleted: false, deletedAt: undefined } : n
      )
    );
  }, [notes]);

  const restoreFolder = useCallback((id: string) => {
    setFolders(prev =>
      prev.map(f =>
        f.id === id ? { ...f, deleted: false, deletedAt: undefined } : f
      )
    );
    setNotes(prev =>
      prev.map(n =>
        n.folderId === id && n.deleted
          ? { ...n, deleted: false, deletedAt: undefined }
          : n
      )
    );
  }, []);

  const permanentlyDeleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const permanentlyDeleteFolder = useCallback((id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
    setNotes(prev => prev.filter(n => !(n.folderId === id && n.deleted)));
  }, []);

  const emptyTrash = useCallback(() => {
    setNotes(prev => prev.filter(n => !n.deleted));
    setFolders(prev => prev.filter(f => !f.deleted));
  }, []);

  const goHome = useCallback(() => {
    setIsHome(true);
    setActiveFolderId(null);
    setShowTrash(false);
    setActiveNoteId(null);
  }, []);

  const selectFolder = useCallback((id: string | null) => {
    setIsHome(false);
    // null = uncategorized, "__all__" = all notes, else folder id
    setActiveFolderId(id === "__all__" ? "__all__" : (id ?? "__unfiled__"));
    setShowTrash(false);
    setActiveNoteId(null);
  }, []);

  // Active (non-deleted) items
  const activeNotes = notes.filter(n => !n.deleted);
  const activeFolders = folders.filter(f => !f.deleted);
  const trashedNotes = notes.filter(n => n.deleted);
  const trashedFolders = folders.filter(f => f.deleted);

  // Unfiled notes count
  const unfiledNotes = activeNotes.filter(n => !n.folderId);

  // Filtered notes based on current view
  const filteredNotes = activeNotes
    .filter(n => {
      // Starred filter
      if (showStarred && !n.starred) return false;
      // Tag filter
      if (filterTag && !n.tags.includes(filterTag)) return false;

      if (isHome || activeFolderId === "__all__") {
        // Show all notes
      } else if (activeFolderId === "__unfiled__") {
        if (n.folderId) return false;
      } else if (activeFolderId) {
        if (n.folderId !== activeFolderId) return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some(t => t.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  // All unique tags across notes
  const allTags = Array.from(new Set(activeNotes.flatMap(n => n.tags))).sort();

  const activeNoteObj = notes.find(n => n.id === activeNoteId) ?? null;

  return {
    notes: filteredNotes,
    allNotes: activeNotes,
    unfiledCount: unfiledNotes.length,
    folders: activeFolders,
    activeNote: activeNoteObj,
    activeNoteId,
    activeFolderId,
    searchQuery,
    showTrash,
    isHome,
    showStarred,
    filterTag,
    allTags,
    trashedNotes,
    trashedFolders,
    setActiveNoteId,
    setActiveFolderId: selectFolder,
    setSearchQuery,
    setShowTrash,
    setShowStarred,
    setFilterTag,
    goHome,
    createNote,
    createNoteFromTemplate,
    updateNote,
    deleteNote,
    togglePin,
    toggleLock,
    toggleStar,
    addTag,
    removeTag,
    createFolder,
    deleteFolder,
    renameFolder,
    changeFolderColor,
    restoreNote,
    restoreFolder,
    permanentlyDeleteNote,
    permanentlyDeleteFolder,
    emptyTrash,
    moveNote,
    duplicateNote,
  };
}
