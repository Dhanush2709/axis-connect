"use client";

import { create } from "zustand";

import type { UserRole } from "@/types";

interface AuthSnapshot {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

interface AuthStoreState {
  isAuthenticated: boolean;
  user: AuthSnapshot | null;
  role: UserRole | null;
  hydrate: (user: AuthSnapshot | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  isAuthenticated: false,
  user: null,
  role: null,
  hydrate: (user) =>
    set({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
    }),
  clear: () =>
    set({
      isAuthenticated: false,
      user: null,
      role: null,
    }),
}));