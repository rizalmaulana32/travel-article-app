export const API_BASE_URL = 'https://extra-brooke-yeremiadio-46b2183e.koyeb.app/api';

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/local',
  REGISTER: '/auth/local/register',
  ME: '/users/me',

  // Articles
  ARTICLES: '/articles',
  ARTICLE_BY_ID: (id: string) => `/articles/${id}`,

  // Comments
  COMMENTS: '/comments',
  COMMENT_BY_ID: (id: string) => `/comments/${id}`,

  // Categories
  CATEGORIES: '/categories',
  CATEGORY_BY_ID: (id: string) => `/categories/${id}`,

  // Upload
  UPLOAD: '/upload',
} as const;

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
} as const;
