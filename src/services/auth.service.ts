import axiosInstance from '@/lib/axios';
import { API_ENDPOINTS } from '@/constants/api';
import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const formData = new URLSearchParams();
    formData.append('identifier', credentials.identifier);
    formData.append('password', credentials.password);

    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.LOGIN,
      formData,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    return response.data;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const formData = new URLSearchParams();
    formData.append('email', credentials.email);
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.REGISTER,
      formData,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await axiosInstance.get<User>(API_ENDPOINTS.ME);
    return response.data;
  },
};
