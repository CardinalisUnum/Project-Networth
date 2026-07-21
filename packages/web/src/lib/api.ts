import axios, { type AxiosError } from 'axios';
import { useAuthStore } from '../stores/auth.store';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryableConfig {
  _retry?: boolean;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    if (error.response?.status !== 401 || !error.config) {
      return Promise.reject(error);
    }

    const original = error.config as typeof error.config & RetryableConfig;
    if (original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    try {
      const { data } = await axios.post<{ success: true; data: { accessToken: string } }>(
        `${API_BASE_URL}/auth/refresh`,
        undefined,
        { withCredentials: true },
      );
      useAuthStore.getState().setAccessToken(data.data.accessToken);
      return await api(original);
    } catch {
      void useAuthStore.getState().logout();
      window.location.href = '/login';
      return Promise.reject(error);
    }
  },
);

export { api };
