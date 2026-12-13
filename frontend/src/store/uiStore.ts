import { create } from "zustand";
import { getTodayDateString, shiftDateString } from "@/utils/date";

interface UiState {
  activeDate: string;
  sidebarCollapsed: boolean;
  setActiveDate: (date: string) => void;
  shiftActiveDate: (deltaDays: number) => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeDate: getTodayDateString(),
  sidebarCollapsed: false,

  setActiveDate: (date) => set({ activeDate: date }),

  shiftActiveDate: (deltaDays) =>
    set((state) => ({ activeDate: shiftDateString(state.activeDate, deltaDays) })),

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
