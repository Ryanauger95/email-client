/**
 * Classification Hooks
 *
 * Custom hooks for triggering classification,
 * completing tasks, and reclassifying threads.
 */

"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";

const THREADS_QUERY_KEY = "threads";

interface ClassificationResponse {
  classification: {
    id: string;
    threadId: string;
    category: string;
    confidence: number;
    reasoning: string | null;
    suggestedAction: string | null;
  };
}

/**
 * Trigger classification for a single thread.
 */
export function useClassifyThread(): UseMutationResult<
  ClassificationResponse,
  Error,
  string
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadId: string) => {
      const res = await fetch(`/api/threads/${threadId}/classify`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.message || "Failed to classify thread");
      }
      return res.json() as Promise<ClassificationResponse>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}

/**
 * Trigger batch classification for multiple threads.
 */
export function useClassifyBatch(): UseMutationResult<
  { classifications: ClassificationResponse[] },
  Error,
  string[]
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadIds: string[]) => {
      const res = await fetch("/api/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadIds }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.message || "Failed to classify threads");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}

/**
 * Mark a task thread as completed.
 */
export function useCompleteTask(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadId: string) => {
      const res = await fetch(`/api/threads/${threadId}/complete`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.message || "Failed to complete task");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [THREADS_QUERY_KEY] });
    },
  });
}
