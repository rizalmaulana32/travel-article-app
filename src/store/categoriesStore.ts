import { create } from 'zustand';
import type { Category } from '@/types';

interface CategoriesState {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  setCategories: (categories: Category[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Category) => void;
  removeCategory: (id: string) => void;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  isLoading: false,
  error: null,

  setCategories: (categories) => set({ categories }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  addCategory: (category) =>
    set((state) => ({ categories: [...state.categories, category] })),

  updateCategory: (id, category) =>
    set((state) => ({
      categories: state.categories.map((c) =>
        c.documentId === id ? category : c
      ),
    })),

  removeCategory: (id) =>
    set((state) => ({
      categories: state.categories.filter((c) => c.documentId !== id),
    })),
}));
