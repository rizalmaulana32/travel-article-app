import axiosInstance from '@/lib/axios';
import { API_ENDPOINTS } from '@/constants/api';
import type { Article, ArticleFilters, ArticleFormData, ApiResponse } from '@/types';

export const articlesService = {
  async getArticles(filters?: ArticleFilters): Promise<ApiResponse<Article[]>> {
    const params = new URLSearchParams();

    // Pagination
    params.append('pagination[page]', String(filters?.page || 1));
    params.append('pagination[pageSize]', String(filters?.pageSize || 10));

    // Populate relations
    params.append('populate[user]', '*');
    params.append('populate[category]', '*');
    params.append('populate[comments][populate][user]', '*');

    // Sorting
    if (filters?.sort) {
      params.append('sort[0]', filters.sort);
    } else {
      // Default sort: newest first
      params.append('sort[0]', 'createdAt:desc');
    }

    // Filters
    if (filters?.title) {
      params.append('filters[title][$containsi]', filters.title);
    }
    if (filters?.category) {
      params.append('filters[category][name][$eqi]', filters.category);
    }
    if (filters?.author) {
      params.append('filters[user][username][$eqi]', filters.author);
    }
    if (filters?.dateFrom) {
      params.append('filters[createdAt][$gte]', filters.dateFrom);
    }
    if (filters?.dateTo) {
      // Add one day to include the entire end date
      const endDate = new Date(filters.dateTo);
      endDate.setDate(endDate.getDate() + 1);
      params.append('filters[createdAt][$lt]', endDate.toISOString().split('T')[0]);
    }

    const response = await axiosInstance.get<ApiResponse<Article[]>>(
      `${API_ENDPOINTS.ARTICLES}?${params.toString()}`
    );
    return response.data;
  },

  async getArticleById(id: string): Promise<ApiResponse<Article>> {
    const params = new URLSearchParams();
    params.append('populate[user]', '*');
    params.append('populate[category]', '*');
    params.append('populate[comments][populate][user]', '*');

    const response = await axiosInstance.get<ApiResponse<Article>>(
      `${API_ENDPOINTS.ARTICLE_BY_ID(id)}?${params.toString()}`
    );
    return response.data;
  },

  async createArticle(data: ArticleFormData): Promise<ApiResponse<Article>> {
    const response = await axiosInstance.post<ApiResponse<Article>>(
      API_ENDPOINTS.ARTICLES,
      { data }
    );
    return response.data;
  },

  async updateArticle(id: string, data: Partial<ArticleFormData>): Promise<ApiResponse<Article>> {
    const response = await axiosInstance.put<ApiResponse<Article>>(
      API_ENDPOINTS.ARTICLE_BY_ID(id),
      { data }
    );
    return response.data;
  },

  async deleteArticle(id: string): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ARTICLE_BY_ID(id));
  },
};
