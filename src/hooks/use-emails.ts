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

const EMAILS_QUERY_KEY = "emails";
const THREADS_QUERY_KEY = "threads";

interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  isInline: boolean;
}

interface EmailDetail {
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

interface EmailFilters {
  accountId?: string;
  threadId?: string;
  search?: string;
  isRead?: boolean;
  page?: number;
  limit?: number;
}

interface EmailsResponse {
  emails: EmailDetail[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Fetch a paginated list of emails with optional filters.
 */
export function useEmails(filters?: EmailFilters): UseQueryResult<EmailsResponse> {
  return useQuery({
    queryKey: [EMAILS_QUERY_KEY, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.accountId) params.set("accountId", filters.accountId);
      if (filters?.threadId) params.set("threadId", filters.threadId);
      if (filters?.search) params.set("search", filters.search);
      if (filters?.isRead !== undefined) params.set("isRead", String(filters.isRead));
      if (filters?.page) params.set("page", String(filters.page));
      if (filters?.limit) params.set("limit", String(filters.limit));

      const res = await fetch(`/api/emails?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || "Failed to fetch emails");
      }
      return res.json() as Promise<EmailsResponse>;
    },
  });
}

/**
 * Fetch a single email by ID.
 */
export function useEmail(id: string | undefined): UseQueryResult<EmailDetail> {
  return useQuery({
    queryKey: [EMAILS_QUERY_KEY, id],
    queryFn: async () => {
      const res = await fetch(`/api/emails/${id}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || "Failed to fetch email");
      }
      return res.json() as Promise<EmailDetail>;
    },
    enabled: !!id,
  });
}

/**
 * Mark an email as read or unread. Invalidates both email and thread queries on success.
 */
export function useMarkAsRead(): UseMutationResult<void, Error, { id: string; isRead?: boolean }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isRead = true }) => {
      const res = await fetch(`/api/emails/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead }),
      });
      if (!res.ok) throw new Error("Failed to mark email as read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [EMAILS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}

export type { EmailDetail, EmailFilters, EmailsResponse };
