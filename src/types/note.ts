export interface Note {
  id: string;
  title: string;
  content: string; // HTML from tiptap
  folderId: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  locked: boolean;
  starred?: boolean;
  deleted?: boolean;
  deletedAt?: string;
  deletedWithFolderId?: string;
  coverImage?: string;
  icon?: string;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  deleted?: boolean;
  deletedAt?: string;
}
