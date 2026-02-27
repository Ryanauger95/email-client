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

const THREADS_QUERY_KEY = "threads";

interface ThreadClassification {
  category: string;
  confidence: number;
  suggestedAction?: string | null;
}

interface LatestEmail {
  id: string;
  from: string;
  fromEmail: string;
  fromName: string | null;
  snippet: string | null;
  receivedAt: string;
}

interface ThreadListItem {
  id: string;
  accountId: string;
  subject: string | null;
  snippet: string | null;
  participants: string[];
  messageCount: number;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  labels: string[];
  lastMessageAt: string | null;
  classification: ThreadClassification | null;
  latestEmail: LatestEmail | null;
}

interface ThreadsResponse {
  threads: ThreadListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ThreadFilters {
  accountId?: string;
  classification?: string;
  isStarred?: boolean;
  isArchived?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  isInline: boolean;
}

interface ThreadEmail {
  id: string;
  threadId: string;
  accountId: string;
  providerMessageId: string;
  from: string;
  fromEmail: string;
  fromName: string | null;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string | null;
  bodyText: string | null;
  bodyHtml: string | null;
  snippet: string | null;
  isRead: boolean;
  isInbound: boolean;
  hasAttachments: boolean;
  receivedAt: string;
  attachments: EmailAttachment[];
}

interface ThreadDetail {
  id: string;
  accountId: string;
  subject: string | null;
  snippet: string | null;
  participants: string[];
  messageCount: number;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  labels: string[];
  lastMessageAt: string | null;
  classification: (ThreadClassification & { isCompleted?: boolean }) | null;
  emails: ThreadEmail[];
}

/**
 * Fetch a paginated list of threads with optional filters.
 */
export function useThreads(filters?: ThreadFilters): UseQueryResult<ThreadsResponse> {
  return useQuery({
    queryKey: [THREADS_QUERY_KEY, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.accountId) params.set("accountId", filters.accountId);
      if (filters?.classification) params.set("classification", filters.classification);
      if (filters?.isStarred !== undefined) params.set("isStarred", String(filters.isStarred));
      if (filters?.isArchived !== undefined) params.set("isArchived", String(filters.isArchived));
      if (filters?.search) params.set("search", filters.search);
      if (filters?.page) params.set("page", String(filters.page));
      if (filters?.limit) params.set("limit", String(filters.limit));

      const res = await fetch(`/api/threads?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || "Failed to fetch threads");
      }
      return res.json() as Promise<ThreadsResponse>;
    },
  });
}

/**
 * Fetch a single thread by ID, including all its emails.
 */
export function useThread(id: string | undefined): UseQueryResult<ThreadDetail> {
  return useQuery({
    queryKey: [THREADS_QUERY_KEY, "detail", id],
    queryFn: async () => {
      const res = await fetch(`/api/threads/${id}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || "Failed to fetch thread");
      }
      return res.json() as Promise<ThreadDetail>;
    },
    enabled: !!id,
  });
}

/**
 * Archive a thread (set isArchived = true). Invalidates the threads query on success.
 */
export function useArchiveThread(): UseMutationResult<void, Error, { id: string; isArchived?: boolean }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isArchived = true }) => {
      const res = await fetch(`/api/threads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived }),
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
export function useStarThread(): UseMutationResult<void, Error, { id: string; isStarred: boolean }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isStarred }) => {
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

/**
 * Mark a thread as read. Invalidates the threads query on success.
 */
export function useMarkThreadRead(): UseMutationResult<void, Error, { id: string; isRead?: boolean }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isRead = true }) => {
      const res = await fetch(`/api/threads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead }),
      });
      if (!res.ok) throw new Error("Failed to mark thread as read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}

export type { ThreadsResponse, ThreadListItem, ThreadDetail, ThreadEmail, ThreadFilters, ThreadClassification };
