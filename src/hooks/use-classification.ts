/**
 * Classification Hooks
 *
 * Custom hooks for fetching AI classifications and triggering
 * reclassification or task completion.
 */

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import type {
  ClassificationCategory,
  ClassificationResult,
} from "@/types/ai";

// TODO: Replace placeholder fetchers with real API calls
// TODO: Add polling or WebSocket subscription for classification updates

const CLASSIFICATIONS_QUERY_KEY = "classifications";

/**
 * Fetch all classifications for a given account, optionally filtered by category.
 */
export function useClassifications(
  accountId: string,
  category?: ClassificationCategory
): UseQueryResult<ClassificationResult[]> {
  return useQuery({
    queryKey: [CLASSIFICATIONS_QUERY_KEY, accountId, category],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/ai/classify?accountId=...&category=...
      const params = new URLSearchParams({ accountId });
      if (category) params.set("category", category);

      const res = await fetch(`/api/ai/classify?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch classifications");
      return res.json() as Promise<ClassificationResult[]>;
    },
    enabled: !!accountId,
  });
}

/**
 * Fetch the classification result for a specific thread.
 */
export function useClassification(
  threadId: string | undefined
): UseQueryResult<ClassificationResult> {
  return useQuery({
    queryKey: [CLASSIFICATIONS_QUERY_KEY, threadId],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/threads/:threadId/classify
      const res = await fetch(`/api/threads/${threadId}/classify`);
      if (!res.ok) throw new Error("Failed to fetch classification");
      return res.json() as Promise<ClassificationResult>;
    },
    enabled: !!threadId,
  });
}

/**
 * Mark an action-required thread as completed.
 */
export function useCompleteTask(
  threadId: string
): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — POST /api/threads/:threadId/complete
      const res = await fetch(`/api/threads/${threadId}/complete`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to complete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [CLASSIFICATIONS_QUERY_KEY],
      });
    },
  });
}

/**
 * Trigger a reclassification of a thread (e.g. after user correction).
 */
export function useReclassify(
  threadId: string
): UseMutationResult<ClassificationResult, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — POST /api/threads/:threadId/classify
      const res = await fetch(`/api/threads/${threadId}/classify`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to reclassify thread");
      return res.json() as Promise<ClassificationResult>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [CLASSIFICATIONS_QUERY_KEY],
      });
    },
  });
}
