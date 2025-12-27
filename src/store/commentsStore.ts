import { create } from 'zustand';
import type { Comment } from '@/types';

interface CommentsState {
  comments: Comment[];
  isLoading: boolean;
  error: string | null;
  setComments: (comments: Comment[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addComment: (comment: Comment) => void;
  updateComment: (id: string, comment: Comment) => void;
  removeComment: (id: string) => void;
}

export const useCommentsStore = create<CommentsState>((set) => ({
  comments: [],
  isLoading: false,
  error: null,

  setComments: (comments) => set({ comments }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  addComment: (comment) =>
    set((state) => ({ comments: [comment, ...state.comments] })),

  updateComment: (id, comment) =>
    set((state) => ({
      comments: state.comments.map((c) => (c.documentId === id ? comment : c)),
    })),

  removeComment: (id) =>
    set((state) => ({
      comments: state.comments.filter((c) => c.documentId !== id),
    })),
}));
