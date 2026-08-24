"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User { id: string; name: string; email: string; }

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      login: async (email) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 800));
        set({ user: { id: Date.now().toString(), name: email.split("@")[0], email }, isLoading: false });
        return true;
      },
      register: async (name, email) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 800));
        set({ user: { id: Date.now().toString(), name, email }, isLoading: false });
        return true;
      },
      logout: () => set({ user: null }),
    }),
    { name: "seedhouse-auth" }
  )
);
