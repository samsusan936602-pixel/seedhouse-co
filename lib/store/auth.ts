"use client";
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginLocal, registerLocal, deleteLocal, type LocalUser } from '@/lib/local-account';
interface AuthStore {
  user: LocalUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  forgetDevice: () => void;
}
export const useAuthStore = create<AuthStore>()(persist((set, get) => ({
  user: null, isLoading: false,
  login: async (email, password) => {
    set({ isLoading: true });
    try { const user = await loginLocal(localStorage, email, password); set({ user }); return Boolean(user); }
    catch { return false; } finally { set({ isLoading: false }); }
  },
  register: async (name, email, password) => {
    set({ isLoading: true });
    try { const user = await registerLocal(localStorage, name, email, password); set({ user }); return true; }
    catch { return false; } finally { set({ isLoading: false }); }
  },
  logout: () => set({ user: null }),
  forgetDevice: () => { const user = get().user; if (user) deleteLocal(localStorage, user.id); set({ user: null }); },
}), { name: 'ericmavora-local-session-v1', partialize: state => ({ user: state.user }) }));
