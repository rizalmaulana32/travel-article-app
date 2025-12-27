import { create } from 'zustand';
import type { Article, ArticleFilters, PaginationMeta } from '@/types';

interface ArticlesState {
  articles: Article[];
  currentArticle: Article | null;
  filters: ArticleFilters;
  pagination: PaginationMeta | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  setArticles: (articles: Article[], pagination?: PaginationMeta) => void;
  appendArticles: (articles: Article[], pagination?: PaginationMeta) => void;
  setCurrentArticle: (article: Article | null) => void;
  setFilters: (filters: ArticleFilters) => void;
  resetFilters: () => void;
  setLoading: (loading: boolean) => void;
  setLoadingMore: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addArticle: (article: Article) => void;
  updateArticle: (id: string, article: Article) => void;
  removeArticle: (id: string) => void;
}

const defaultFilters: ArticleFilters = {
  page: 1,
  pageSize: 10,
  title: '',
  category: '',
  author: '',
  sort: 'createdAt:desc',
  dateFrom: undefined,
  dateTo: undefined,
};

export const useArticlesStore = create<ArticlesState>((set) => ({
  articles: [],
  currentArticle: null,
  filters: defaultFilters,
  pagination: null,
  isLoading: false,
  isLoadingMore: false,
  hasMore: true,
  error: null,

  setArticles: (articles, pagination) =>
    set({
      articles,
      pagination: pagination || null,
      hasMore: pagination ? pagination.page < pagination.pageCount : false,
    }),

  appendArticles: (articles, pagination) =>
    set((state) => ({
      articles: [...state.articles, ...articles],
      pagination: pagination || null,
      hasMore: pagination ? pagination.page < pagination.pageCount : false,
    })),

  setCurrentArticle: (article) => set({ currentArticle: article }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: defaultFilters }),

  setLoading: (loading) => set({ isLoading: loading }),

  setLoadingMore: (loading) => set({ isLoadingMore: loading }),

  setError: (error) => set({ error }),

  addArticle: (article) =>
    set((state) => ({ articles: [article, ...state.articles] })),

  updateArticle: (id, article) =>
    set((state) => ({
      articles: state.articles.map((a) =>
        a.documentId === id ? article : a
      ),
      currentArticle:
        state.currentArticle?.documentId === id ? article : state.currentArticle,
    })),

  removeArticle: (id) =>
    set((state) => ({
      articles: state.articles.filter((a) => a.documentId !== id),
    })),
}));
