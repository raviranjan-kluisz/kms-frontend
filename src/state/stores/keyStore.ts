import { create } from 'zustand';
import type { Key, KeyFilter } from '@/types/key.types';

/**
 * Key Store State Interface
 */
interface KeyStoreState {
  // State
  keys: Key[];
  selectedKey: Key | null;
  filter: KeyFilter;
  isLoading: boolean;

  // Actions
  setKeys: (keys: Key[]) => void;
  selectKey: (key: Key | null) => void;
  setFilter: (filter: Partial<KeyFilter>) => void;
  updateKeyInList: (keyId: string, updates: Partial<Key>) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

const initialState = {
  keys: [],
  selectedKey: null,
  filter: {
    state: 'all' as const,
    ou: '',
    search: '',
  },
  isLoading: false,
};

/**
 * Zustand store for key management state
 */
export const useKeyStore = create<KeyStoreState>((set) => ({
  ...initialState,

  /**
   * Set the list of keys
   */
  setKeys: (keys) => set({ keys }),

  /**
   * Select a specific key
   */
  selectKey: (key) => set({ selectedKey: key }),

  /**
   * Update filter criteria
   */
  setFilter: (filter) =>
    set((state) => ({
      filter: { ...state.filter, ...filter },
    })),

  /**
   * Update a specific key in the list
   */
  updateKeyInList: (keyId, updates) =>
    set((state) => ({
      keys: state.keys.map((key) =>
        key.keyId === keyId ? { ...key, ...updates } : key
      ),
      selectedKey:
        state.selectedKey?.keyId === keyId
          ? { ...state.selectedKey, ...updates }
          : state.selectedKey,
    })),

  /**
   * Set loading state
   */
  setLoading: (loading) => set({ isLoading: loading }),

  /**
   * Reset store to initial state
   */
  reset: () => set(initialState),
}));
