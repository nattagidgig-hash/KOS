import { create } from "zustand";

interface EditorState {
  noteId: string | null;
  title: string;
  content: string;
  tags: string[];
  isDirty: boolean;
  setNoteId: (id: string | null) => void;
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
  setTags: (tags: string[]) => void;
  setDirty: (dirty: boolean) => void;
  reset: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  noteId: null,
  title: "",
  content: "",
  tags: [],
  isDirty: false,
  setNoteId: (id) => set({ noteId: id }),
  setTitle: (title) => set({ title, isDirty: true }),
  setContent: (content) => set({ content, isDirty: true }),
  setTags: (tags) => set({ tags, isDirty: true }),
  setDirty: (dirty) => set({ isDirty: dirty }),
  reset: () => set({ noteId: null, title: "", content: "", tags: [], isDirty: false }),
}));
