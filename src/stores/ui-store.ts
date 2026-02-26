/**
 * UI Store (Zustand)
 *
 * Client-side state for global UI elements: sidebar, compose modal,
 * search panel, and generic modal management.
 */

import { create } from "zustand";

// TODO: Persist sidebar open/close state to localStorage
// TODO: Add keyboard shortcut state tracking

interface UIStore {
  /** Whether the sidebar navigation is open */
  sidebarOpen: boolean;
  /** Whether the compose email modal is open */
  composeOpen: boolean;
  /** Whether the search panel/overlay is open */
  searchOpen: boolean;
  /** The currently active modal identifier, or null */
  activeModal: string | null;

  /** Toggle or set the sidebar open state */
  setSidebarOpen: (open: boolean) => void;
  /** Toggle or set the compose modal open state */
  setComposeOpen: (open: boolean) => void;
  /** Toggle or set the search panel open state */
  setSearchOpen: (open: boolean) => void;
  /** Set the active modal by identifier, or null to close */
  setActiveModal: (modal: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  composeOpen: false,
  searchOpen: false,
  activeModal: null,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setComposeOpen: (open) => set({ composeOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setActiveModal: (modal) => set({ activeModal: modal }),
}));
