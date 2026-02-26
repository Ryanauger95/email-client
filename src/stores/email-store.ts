/**
 * Email Store (Zustand)
 *
 * Client-side state for the currently selected thread and email.
 * Used by the inbox/thread views to track what the user is looking at.
 */

import { create } from "zustand";

// TODO: Consider persisting selection to URL search params for deep linking
// TODO: Add keyboard navigation state (focused index, etc.)

interface EmailStore {
  /** The currently selected thread ID, or null if none */
  selectedThreadId: string | null;
  /** The currently selected email ID within a thread, or null */
  selectedEmailId: string | null;

  /** Set the selected thread (clears email selection) */
  setSelectedThread: (threadId: string | null) => void;
  /** Set the selected email within the current thread */
  setSelectedEmail: (emailId: string | null) => void;
  /** Clear both selections */
  clearSelection: () => void;
}

export const useEmailStore = create<EmailStore>((set) => ({
  selectedThreadId: null,
  selectedEmailId: null,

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
}));
