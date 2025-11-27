import { create } from 'zustand';
import api from '../api/axios';

interface User {
  uid?: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  idToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  autoLogin: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  idToken: localStorage.getItem('idToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      // Don't send Authorization header for login
      const response = await api.post('/login', { email, password }, {
        headers: { Authorization: undefined }
      });
      
      const { idToken, refreshToken, ...userData } = response.data;
      
      // Store tokens
      localStorage.setItem('idToken', idToken);
      localStorage.setItem('refreshToken', refreshToken);
      
      set({
        user: userData,
        idToken,
        refreshToken,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Login failed';
      set({ error: errorMessage, isLoading: false });
      throw new Error(errorMessage);
    }
  },

  signup: async (name, email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      await api.post('/signup', { name, email, password }, {
        headers: { Authorization: undefined }
      });
      
      set({ isLoading: false });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Signup failed';
      set({ error: errorMessage, isLoading: false });
      throw new Error(errorMessage);
    }
  },

  logout: () => {
    localStorage.clear();
    set({
      user: null,
      idToken: null,
      refreshToken: null,
      error: null,
    });
  },

  autoLogin: async () => {
    const token = localStorage.getItem('idToken');
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      set({ isLoading: true });
      const response = await api.get('/profile');
      
      set({
        user: response.data,
        idToken: token,
        refreshToken: localStorage.getItem('refreshToken'),
        isLoading: false,
      });
    } catch (error) {
      // Token is invalid, clear storage
      localStorage.clear();
      set({
        user: null,
        idToken: null,
        refreshToken: null,
        isLoading: false,
      });
    }
  },

  setError: (error) => set({ error }),
}));
