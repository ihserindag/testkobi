import { create } from 'zustand';
import api from '../api/axios';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/auth/login', {
        email,
        password
      });

      const { user, token } = response.data.data;

      // Normalize role to lowercase
      if (user && user.role) {
        user.role = user.role.toLowerCase();
      }

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      });
      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || error.response?.data?.error || 'Giriş başarısız',
        isLoading: false
      });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put('/api/users/me', data);
      const updatedUser = response.data.data;

      // Normalize role to lowercase
      if (updatedUser && updatedUser.role) {
        updatedUser.role = updatedUser.role.toLowerCase();
      }

      localStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser, isLoading: false });
      return { success: true, message: response.data.message };
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Profil güncellenemedi',
        isLoading: false
      });
      return { success: false, error: error.response?.data?.error || 'Profil güncellenemedi' };
    }
  }
}));

export default useAuthStore;
