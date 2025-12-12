import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * UI Store State Interface
 */
interface UiStoreState {
  // State
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

/**
 * Zustand store for UI state
 * Persisted to localStorage
 */
export const useUiStore = create<UiStoreState>()(
  persist(
    (set) => ({
      // Initial state
      sidebarOpen: true,
      theme: 'light',

      // Actions
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'kluisz-kms-ui-store', // localStorage key
    }
  )
);
