"use client";

import { create } from "zustand";

import type { PaletteMode } from "@mui/material/styles";

interface UiStoreState {
  mode: PaletteMode;
  sidebarCollapsed: boolean;
  toastQueue: Array<{ id: string; message: string; severity: "success" | "info" | "warning" | "error" }>;
  setMode: (mode: PaletteMode) => void;
  toggleMode: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  pushToast: (toast: { message: string; severity: "success" | "info" | "warning" | "error" }) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiStoreState>((set, get) => ({
  mode: "light",
  sidebarCollapsed: false,
  toastQueue: [],
  setMode: (mode) => set({ mode }),
  toggleMode: () => set({ mode: get().mode === "light" ? "dark" : "light" }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  pushToast: ({ message, severity }) =>
    set((state) => {
      const next = [{ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, message, severity }, ...state.toastQueue].slice(0, 3);
      return { toastQueue: next };
    }),
  dismissToast: (id) => set((state) => ({ toastQueue: state.toastQueue.filter((t) => t.id !== id) })),
}));