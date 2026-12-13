import type { AuthUser, LoginRequest } from "@/types";
import { apiRequest, ApiError } from "@/services/apiClient";

export const authService = {
  async login(payload: LoginRequest): Promise<AuthUser> {
    return apiRequest<AuthUser>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async me(): Promise<AuthUser | null> {
    try {
      return await apiRequest<AuthUser>("/auth/me");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return null;
      }
      throw err;
    }
  },

  async logout(): Promise<void> {
    await apiRequest<{ loggedOut: boolean }>("/auth/logout", {
      method: "POST",
    });
  },

  async updateStudentPin(pin: string): Promise<void> {
    await apiRequest<{ updated: boolean }>("/auth/student-pin", {
      method: "PUT",
      body: JSON.stringify({ pin }),
    });
  },

  async getStudentProfile(): Promise<{ name: string }> {
    return apiRequest<{ name: string }>("/auth/student-profile");
  },

  async updateStudentProfile(name: string): Promise<{ name: string }> {
    return apiRequest<{ name: string }>("/auth/student-profile", {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
  },
};
