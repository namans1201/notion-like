import { useState, useEffect, useCallback } from "react";
import type { Note, Folder } from "@/types/note";

const NOTES_KEY = "notecraft-notes";
const FOLDERS_KEY = "notecraft-folders";
const ALL_NOTES_ID = "__all__";
const UNFILED_ID = "__unfiled__";

const generateId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const defaultFolders: Folder[] = [
  { id: "ideas", name: "Ideas", color: "hsl(210 50% 75%)", createdAt: now() },
  { id: "drafts", name: "Drafts", color: "hsl(140 20% 70%)", createdAt: now() },
  { id: "archive", name: "Archive", color: "hsl(25 35% 60%)", createdAt: now() },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const normalizeNote = (value: unknown): Note | null => {
  if (!isRecord(value) || typeof value.id !== "string") return null;

  const createdAt = typeof value.createdAt === "string" ? value.createdAt : now();
  const storedFolderId = typeof value.folderId === "string" ? value.folderId : null;
  const note: Note = {
    id: value.id,
    title: typeof value.title === "string" ? value.title : "Untitled",
    content: typeof value.content === "string" ? value.content : "",
    folderId: storedFolderId === ALL_NOTES_ID || storedFolderId === UNFILED_ID
      ? null
      : storedFolderId,
    tags: Array.isArray(value.tags)
      ? value.tags.filter((tag): tag is string => typeof tag === "string")
      : [],
    createdAt,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : createdAt,
    pinned: value.pinned === true,
    locked: value.locked === true,
  };

  if (value.starred === true) note.starred = true;
  if (value.deleted === true) note.deleted = true;
  if (typeof value.deletedAt === "string") note.deletedAt = value.deletedAt;
  if (typeof value.deletedWithFolderId === "string") {
    note.deletedWithFolderId = value.deletedWithFolderId;
  }
  if (typeof value.coverImage === "string") note.coverImage = value.coverImage;
  if (typeof value.icon === "string") note.icon = value.icon;

  return note;
};

const normalizeFolder = (value: unknown): Folder | null => {
  if (!isRecord(value) || typeof value.id !== "string") return null;

  const folder: Folder = {
    id: value.id,
    name: typeof value.name === "string" ? value.name : "Untitled folder",
    color: typeof value.color === "string" ? value.color : "hsl(0 0% 55%)",
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now(),
  };

  if (value.deleted === true) folder.deleted = true;
  if (typeof value.deletedAt === "string") folder.deletedAt = value.deletedAt;

  return folder;
};

const loadCollection = <T>(
  key: string,
  fallback: T[],
  normalize: (value: unknown) => T | null,
): T[] => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return fallback;

    const parsed: unknown = JSON.parse(data);
    if (!Array.isArray(parsed)) return fallback;
    return parsed.map(normalize).filter((item): item is T => item !== null);
  } catch {
    return fallback;
  }
};

const persistCollection = (key: string, value: unknown[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the app usable when storage is unavailable or full.
  }
};

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() =>
    loadCollection(NOTES_KEY, [], normalizeNote)
  );
  const [folders, setFolders] = useState<Folder[]>(() =>
    loadCollection(FOLDERS_KEY, defaultFolders, normalizeFolder)
  );
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(UNFILED_ID);
  const [searchQuery, setSearchQuery] = useState("");
  const [showTrash, setShowTrash] = useState(false);
  const [isHome, setIsHome] = useState(true);
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [showStarred, setShowStarred] = useState(false);

  useEffect(() => {
    persistCollection(NOTES_KEY, notes);
  }, [notes]);

  useEffect(() => {
    persistCollection(FOLDERS_KEY, folders);
  }, [folders]);

  const resolveFolderId = useCallback((folderId?: string | null) => {
    const candidate = folderId === undefined ? activeFolderId : folderId;
    if (!candidate || candidate === ALL_NOTES_ID || candidate === UNFILED_ID) {
      return null;
    }
    return folders.some(folder => folder.id === candidate && !folder.deleted)
      ? candidate
      : null;
  }, [activeFolderId, folders]);

  const activateCreatedNote = useCallback((note: Note) => {
    setActiveNoteId(note.id);
    setActiveFolderId(note.folderId ?? UNFILED_ID);
    setIsHome(false);
    setShowTrash(false);
    setShowStarred(false);
    setFilterTag(null);
    setSearchQuery("");
  }, []);

  const createNote = useCallback((folderId?: string | null) => {
    const resolvedFolderId = resolveFolderId(folderId);
    const timestamp = now();
    const note: Note = {
      id: generateId(),
      title: "Untitled",
      content: "",
      folderId: resolvedFolderId,
      tags: [],
      createdAt: timestamp,
      updatedAt: timestamp,
      pinned: false,
      locked: false,
    };
    setNotes(prev => [note, ...prev]);
    activateCreatedNote(note);
    return note;
  }, [activateCreatedNote, resolveFolderId]);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id ? { ...n, ...updates, id: n.id, updatedAt: now() } : n
      )
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id
          ? {
              ...n,
              deleted: true,
              deletedAt: now(),
              deletedWithFolderId: undefined,
            }
          : n
      )
    );
    setActiveNoteId(current => current === id ? null : current);
  }, []);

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

  const createNoteFromTemplate = useCallback((title: string, content: string, folderId?: string | null) => {
    const resolvedFolderId = resolveFolderId(folderId);
    const timestamp = now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      folderId: resolvedFolderId,
      tags: [],
      createdAt: timestamp,
      updatedAt: timestamp,
      pinned: false,
      locked: false,
    };
    setNotes(prev => [note, ...prev]);
    activateCreatedNote(note);
    return note;
  }, [activateCreatedNote, resolveFolderId]);

  const createFolder = useCallback((name: string) => {
    const folder: Folder = {
      id: generateId(),
      name,
      color: `hsl(${Math.floor(Math.random() * 360)} 30% 65%)`,
      createdAt: now(),
    };
    setFolders(prev => [...prev, folder]);
    return folder;
  }, []);

  const deleteFolder = useCallback((id: string) => {
    const deletedAt = now();
    setFolders(prev =>
      prev.map(f => (f.id === id ? { ...f, deleted: true, deletedAt } : f))
    );
    setNotes(prev =>
      prev.map(n =>
        n.folderId === id && !n.deleted
          ? { ...n, deleted: true, deletedAt, deletedWithFolderId: id }
          : n
      )
    );
    setActiveNoteId(current =>
      notes.some(note => note.id === current && note.folderId === id) ? null : current
    );
    if (activeFolderId === id) {
      setActiveFolderId(UNFILED_ID);
      setIsHome(false);
    }
  }, [activeFolderId, notes]);

  const renameFolder = useCallback((id: string, name: string) => {
    setFolders(prev => prev.map(f => (f.id === id ? { ...f, name } : f)));
  }, []);

  const moveNote = useCallback((noteId: string, folderId: string | null) => {
    if (folderId !== null && !folders.some(folder => folder.id === folderId && !folder.deleted)) {
      return;
    }
    setNotes(prev =>
      prev.map(n =>
        n.id === noteId ? { ...n, folderId, updatedAt: now() } : n
      )
    );
  }, [folders]);

  const duplicateNote = useCallback((id: string) => {
    const original = notes.find(n => n.id === id);
    if (!original) return null;
    const timestamp = now();
    const dup: Note = {
      ...original,
      id: generateId(),
      title: `${original.title} (copy)`,
      createdAt: timestamp,
      updatedAt: timestamp,
      pinned: false,
      deleted: false,
      deletedAt: undefined,
      deletedWithFolderId: undefined,
    };
    setNotes(prev => [dup, ...prev]);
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
        n.id === id
          ? {
              ...n,
              deleted: false,
              deletedAt: undefined,
              deletedWithFolderId: undefined,
            }
          : n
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
        n.deletedWithFolderId === id
          ? {
              ...n,
              deleted: false,
              deletedAt: undefined,
              deletedWithFolderId: undefined,
            }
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
    setSearchQuery("");
    setShowStarred(false);
    setFilterTag(null);
  }, []);

  const selectFolder = useCallback((id: string | null) => {
    setIsHome(false);
    // null = uncategorized, "__all__" = all notes, else folder id
    setActiveFolderId(id === ALL_NOTES_ID ? ALL_NOTES_ID : (id ?? UNFILED_ID));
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

      if (isHome || activeFolderId === ALL_NOTES_ID) {
        // Show all notes
      } else if (activeFolderId === UNFILED_ID) {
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

  const activeNoteObj = notes.find(n => n.id === activeNoteId && !n.deleted) ?? null;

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
