import { create } from 'zustand';
import { api } from '../lib/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

interface ApiEnvelope<T> {
  success: true;
  data: T;
}

interface AuthStore {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Silently restores a session on app boot using the httpOnly refresh cookie. */
  hydrate: () => Promise<void>;
  setAccessToken: (token: string) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  login: async (email, password) => {
    const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/login', { email, password });
    set({ user: data.data.user, accessToken: data.data.accessToken, isAuthenticated: true });
  },

  register: async (name, email, password) => {
    const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/register', { name, email, password });
    set({ user: data.data.user, accessToken: data.data.accessToken, isAuthenticated: true });
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ user: null, accessToken: null, isAuthenticated: false });
    }
  },

  hydrate: async () => {
    try {
      const { data } = await api.post<ApiEnvelope<{ accessToken: string }>>('/auth/refresh');
      set({ accessToken: data.data.accessToken, isAuthenticated: true });
    } catch {
      set({ user: null, accessToken: null, isAuthenticated: false });
    }
  },

  setAccessToken: (token) => {
    set({ accessToken: token });
  },
}));
