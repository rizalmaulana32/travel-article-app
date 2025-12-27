import axiosInstance from '@/lib/axios';
import { API_ENDPOINTS } from '@/constants/api';
import type { UploadResponse } from '@/types';

export const uploadService = {
  async uploadFile(file: File): Promise<UploadResponse[]> {
    const formData = new FormData();
    formData.append('files', file);

    const response = await axiosInstance.post<UploadResponse[]>(
      API_ENDPOINTS.UPLOAD,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};
