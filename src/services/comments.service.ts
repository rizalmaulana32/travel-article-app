import axiosInstance from '@/lib/axios';
import { API_ENDPOINTS } from '@/constants/api';
import type { Comment, CommentFormData, ApiResponse } from '@/types';

export const commentsService = {
  async getComments(articleId?: number): Promise<ApiResponse<Comment[]>> {
    const params = new URLSearchParams();
    params.append('populate[user]', '*');
    params.append('populate[article]', '*');
    params.append('sort[0]', 'createdAt:desc');

    if (articleId) {
      params.append('filters[article][id][$eq]', String(articleId));
    }

    const response = await axiosInstance.get<ApiResponse<Comment[]>>(
      `${API_ENDPOINTS.COMMENTS}?${params.toString()}`
    );
    return response.data;
  },

  async getCommentById(id: string): Promise<ApiResponse<Comment>> {
    const params = new URLSearchParams();
    params.append('populate[user]', '*');
    params.append('populate[article]', '*');

    const response = await axiosInstance.get<ApiResponse<Comment>>(
      `${API_ENDPOINTS.COMMENT_BY_ID(id)}?${params.toString()}`
    );
    return response.data;
  },

  async createComment(data: CommentFormData): Promise<ApiResponse<Comment>> {
    const response = await axiosInstance.post<ApiResponse<Comment>>(
      API_ENDPOINTS.COMMENTS,
      { data }
    );
    return response.data;
  },

  async updateComment(id: string, content: string): Promise<ApiResponse<Comment>> {
    const response = await axiosInstance.put<ApiResponse<Comment>>(
      API_ENDPOINTS.COMMENT_BY_ID(id),
      { data: { content } }
    );
    return response.data;
  },

  async deleteComment(id: string): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.COMMENT_BY_ID(id));
  },
};
