import { create } from "zustand"

interface UiState {
  /** Mobile only: whether the workspace/channel sidebar is slid open. */
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}))
