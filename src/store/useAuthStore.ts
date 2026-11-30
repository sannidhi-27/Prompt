import { create } from 'zustand';
import { User, UserRole } from '../data/types';
import { authService } from '../services/authService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role: UserRole, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: authService.getUser(),
  isAuthenticated: authService.isAuthenticated(),
  isLoading: false,

  login: async (email: string, role: UserRole, rememberMe = true) => {
    set({ isLoading: true });
    try {
      const res = await authService.login(email, role, rememberMe);
      if (res.success && res.user) {
        set({ user: res.user, isAuthenticated: true, isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.error || 'Authentication failed' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err?.message || 'Unexpected login error' };
    }
  },

  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (data: Partial<User>) => {
    const updated = authService.updateUserProfile(data);
    if (updated) {
      set({ user: updated });
    }
  },
}));
