import axiosInstance from '@/lib/axios';
import { API_ENDPOINTS } from '@/constants/api';
import type { Category, ApiResponse } from '@/types';

export const categoriesService = {
  async getCategories(): Promise<ApiResponse<Category[]>> {
    const response = await axiosInstance.get<ApiResponse<Category[]>>(
      API_ENDPOINTS.CATEGORIES
    );
    return response.data;
  },

  async getCategoryById(id: string): Promise<ApiResponse<Category>> {
    const response = await axiosInstance.get<ApiResponse<Category>>(
      API_ENDPOINTS.CATEGORY_BY_ID(id)
    );
    return response.data;
  },

  async createCategory(name: string): Promise<ApiResponse<Category>> {
    const response = await axiosInstance.post<ApiResponse<Category>>(
      API_ENDPOINTS.CATEGORIES,
      { data: { name } }
    );
    return response.data;
  },

  async updateCategory(id: string, name: string): Promise<ApiResponse<Category>> {
    const response = await axiosInstance.put<ApiResponse<Category>>(
      API_ENDPOINTS.CATEGORY_BY_ID(id),
      { data: { name } }
    );
    return response.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.CATEGORY_BY_ID(id));
  },
};
