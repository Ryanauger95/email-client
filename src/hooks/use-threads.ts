/**
 * Thread Hooks
 *
 * Custom hooks for fetching and mutating email threads
 * using TanStack React Query.
 */

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { EmailThread, ThreadFilters } from "@/types/email";

// TODO: Replace placeholder fetchers with real API calls
// TODO: Add optimistic updates for archive/star toggling
// TODO: Add infinite query variant for scroll-based pagination

const THREADS_QUERY_KEY = "threads";

/**
 * Fetch a paginated list of threads for a given account, with optional filters.
 */
export function useThreads(
  accountId: string,
  filters?: ThreadFilters
): UseQueryResult<EmailThread[]> {
  return useQuery({
    queryKey: [THREADS_QUERY_KEY, accountId, filters],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/threads?accountId=...&filters=...
      const params = new URLSearchParams({ accountId });
      if (filters?.isRead !== undefined)
        params.set("isRead", String(filters.isRead));
      if (filters?.isArchived !== undefined)
        params.set("isArchived", String(filters.isArchived));
      if (filters?.category) params.set("category", filters.category);
      if (filters?.search) params.set("search", filters.search);
      if (filters?.limit) params.set("limit", String(filters.limit));
      if (filters?.offset) params.set("offset", String(filters.offset));

      const res = await fetch(`/api/threads?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch threads");
      return res.json() as Promise<EmailThread[]>;
    },
    enabled: !!accountId,
  });
}

/**
 * Fetch a single thread by ID, including its emails.
 */
export function useThread(
  id: string | undefined
): UseQueryResult<EmailThread> {
  return useQuery({
    queryKey: [THREADS_QUERY_KEY, id],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/threads/:id
      const res = await fetch(`/api/threads/${id}`);
      if (!res.ok) throw new Error("Failed to fetch thread");
      return res.json() as Promise<EmailThread>;
    },
    enabled: !!id,
  });
}

/**
 * Archive a thread. Invalidates the threads query on success.
 */
export function useArchiveThread(
  id: string
): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — PATCH /api/threads/:id { isArchived: true }
      const res = await fetch(`/api/threads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: true }),
      });
      if (!res.ok) throw new Error("Failed to archive thread");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}

/**
 * Toggle the starred status of a thread. Invalidates the threads query on success.
 */
export function useStarThread(
  id: string
): UseMutationResult<void, Error, boolean> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (isStarred: boolean) => {
      // TODO: Implement API call — PATCH /api/threads/:id { isStarred }
      const res = await fetch(`/api/threads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isStarred }),
      });
      if (!res.ok) throw new Error("Failed to update star status");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}
