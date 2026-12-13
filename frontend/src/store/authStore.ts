import { create } from "zustand";
import type { AuthUser, LoginRequest, Role } from "@/types";
import { authService } from "@/services/authService";

interface AuthState {
  user: AuthUser | null;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isHydrated: false,
  isLoading: false,
  error: null,

  login: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.login(payload);
      set({ user, isLoading: false, isHydrated: true, error: null });
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "That PIN doesn’t match this role.";
      set({ isLoading: false, error: message });
      return false;
    }
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, error: null });
  },

  hydrate: async () => {
    try {
      const user = await authService.me();
      set({ user, isHydrated: true });
    } catch {
      set({ user: null, isHydrated: true });
    }
  },

  clearError: () => set({ error: null }),
}));

export function getDefaultRouteForRole(role: Role): string {
  return role === "STUDENT" ? "/student/today" : "/admin/overview";
}
