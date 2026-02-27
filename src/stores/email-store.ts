/**
 * Email Store (Zustand)
 *
 * Client-side state for the currently selected thread, email,
 * multi-select for bulk actions, and active account tracking.
 */

import { create } from "zustand";

interface EmailStore {
  /** The currently selected thread ID, or null if none */
  selectedThreadId: string | null;
  /** The currently selected email ID within a thread, or null */
  selectedEmailId: string | null;
  /** Set of thread IDs for multi-select / bulk actions */
  selectedThreadIds: Set<string>;
  /** The currently active (viewing) account ID, or null for "all accounts" */
  activeAccountId: string | null;

  /** Set the selected thread (clears email selection) */
  setSelectedThread: (threadId: string | null) => void;
  /** Set the selected email within the current thread */
  setSelectedEmail: (emailId: string | null) => void;
  /** Clear both selections */
  clearSelection: () => void;

  /** Add a thread to the multi-select set */
  selectThread: (threadId: string) => void;
  /** Remove a thread from the multi-select set */
  deselectThread: (threadId: string) => void;
  /** Toggle a thread in the multi-select set */
  toggleThread: (threadId: string) => void;
  /** Clear all multi-select selections */
  clearMultiSelection: () => void;

  /** Set the active account ID */
  setActiveAccountId: (accountId: string | null) => void;
}

export const useEmailStore = create<EmailStore>((set) => ({
  selectedThreadId: null,
  selectedEmailId: null,
  selectedThreadIds: new Set<string>(),
  activeAccountId: null,

  setSelectedThread: (threadId) =>
    set({
      selectedThreadId: threadId,
      selectedEmailId: null,
    }),

  setSelectedEmail: (emailId) =>
    set({
      selectedEmailId: emailId,
    }),

  clearSelection: () =>
    set({
      selectedThreadId: null,
      selectedEmailId: null,
    }),

  selectThread: (threadId) =>
    set((state) => {
      const next = new Set(state.selectedThreadIds);
      next.add(threadId);
      return { selectedThreadIds: next };
    }),

  deselectThread: (threadId) =>
    set((state) => {
      const next = new Set(state.selectedThreadIds);
      next.delete(threadId);
      return { selectedThreadIds: next };
    }),

  toggleThread: (threadId) =>
    set((state) => {
      const next = new Set(state.selectedThreadIds);
      if (next.has(threadId)) {
        next.delete(threadId);
      } else {
        next.add(threadId);
      }
      return { selectedThreadIds: next };
    }),

  clearMultiSelection: () =>
    set({ selectedThreadIds: new Set<string>() }),

  setActiveAccountId: (accountId) =>
    set({ activeAccountId: accountId }),
}));
