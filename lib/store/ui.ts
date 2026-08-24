"use client";

import { create } from "zustand";

interface UIStore {
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  searchOpen: false,
  setSearchOpen: (v) => set({ searchOpen: v }),
}));
