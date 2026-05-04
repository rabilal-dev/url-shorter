import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (email: string, password: string) => apiClient.post('/user/login', { email, password }),
  signup: (name: string, email: string, password: string) => apiClient.post('/user/register', { name, email, password }),
};

export const linkAPI = {
  createLink: (data: { originalUrl: string; shortUrl?: string }) => apiClient.post('/link', data),
  getLinks: () => apiClient.get('/link'),
  getLink: (id: string) => apiClient.get(`/link/${id}`),
  updateLink: (id: string, data: any) => apiClient.put(`/link/${id}`, data),
  deleteLink: (id: string) => apiClient.delete(`/link/${id}`),
};

export const clickAPI = {
  getStats: (linkId: string, page = 1, limit = 100) =>
    apiClient.get(`/click/link/${linkId}?page=${page}&limit=${limit}`),
  getAllStats: (page = 1, limit = 100) =>
    apiClient.get(`/click/all?page=${page}&limit=${limit}`),
};

export default apiClient;
