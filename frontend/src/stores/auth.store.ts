import { create } from "zustand";
import type { User } from "@/types/user";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (token: string | null) => void;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  accessToken: null,

  isAuthenticated: false,

  setAuth: (user, accessToken) => {
    set({ user, accessToken });
  },

  setAccessToken: (accessToken) => {
    set({
      accessToken,
    });
  },

  setUser: (user) => {
    set({
      user,
      isAuthenticated: true,
    });
  },

  clearAuth: () => {
    set({
      user: null,
      isAuthenticated: false,
    });
  },
}));
