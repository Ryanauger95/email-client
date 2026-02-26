/**
 * Email Hooks
 *
 * Custom hooks for fetching and mutating individual emails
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
import type { Email, EmailFilters } from "@/types/email";

// TODO: Replace placeholder fetchers with real API calls
// TODO: Add optimistic updates for mark-as-read
// TODO: Add error handling / toast notifications

const EMAILS_QUERY_KEY = "emails";

/**
 * Fetch a paginated list of emails for a given account, with optional filters.
 */
export function useEmails(
  accountId: string,
  filters?: EmailFilters
): UseQueryResult<Email[]> {
  return useQuery({
    queryKey: [EMAILS_QUERY_KEY, accountId, filters],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/emails?accountId=...&filters=...
      const params = new URLSearchParams({ accountId });
      if (filters?.isRead !== undefined)
        params.set("isRead", String(filters.isRead));
      if (filters?.search) params.set("search", filters.search);
      if (filters?.limit) params.set("limit", String(filters.limit));
      if (filters?.offset) params.set("offset", String(filters.offset));

      const res = await fetch(`/api/emails?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch emails");
      return res.json() as Promise<Email[]>;
    },
    enabled: !!accountId,
  });
}

/**
 * Fetch a single email by ID.
 */
export function useEmail(id: string | undefined): UseQueryResult<Email> {
  return useQuery({
    queryKey: [EMAILS_QUERY_KEY, id],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/emails/:id
      const res = await fetch(`/api/emails/${id}`);
      if (!res.ok) throw new Error("Failed to fetch email");
      return res.json() as Promise<Email>;
    },
    enabled: !!id,
  });
}

/**
 * Mark an email as read. Invalidates the emails query on success.
 */
export function useMarkAsRead(
  id: string
): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — PATCH /api/emails/:id { isRead: true }
      const res = await fetch(`/api/emails/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      if (!res.ok) throw new Error("Failed to mark email as read");
    },
    onSuccess: () => {
      // TODO: Consider optimistic update instead of full invalidation
      queryClient.invalidateQueries({ queryKey: [EMAILS_QUERY_KEY] });
    },
  });
}
