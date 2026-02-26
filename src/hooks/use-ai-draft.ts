/**
 * AI Draft Hooks
 *
 * Custom hooks for generating and refining AI-powered
 * email draft replies using TanStack React Query mutations.
 */

"use client";

import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { DraftResult, DraftOptions } from "@/types/ai";

// TODO: Add streaming support for real-time draft generation
// TODO: Integrate file context from connected file providers
// TODO: Add undo/version history for draft refinements

/**
 * Return type for the useGenerateDraft hook, providing convenient
 * aliases alongside the full mutation result.
 */
interface UseGenerateDraftReturn {
  /** The generated draft result, if available */
  draft: DraftResult | undefined;
  /** Whether the draft is currently being generated */
  isLoading: boolean;
  /** Trigger draft generation with the given options */
  generate: (options?: Partial<DraftOptions>) => void;
  /** The full mutation result object */
  mutation: UseMutationResult<DraftResult, Error, Partial<DraftOptions> | undefined>;
}

/**
 * Generate an AI draft reply for a given thread.
 */
export function useGenerateDraft(threadId: string): UseGenerateDraftReturn {
  const mutation = useMutation({
    mutationFn: async (options?: Partial<DraftOptions>) => {
      // TODO: Implement API call — POST /api/ai/draft
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, ...options }),
      });
      if (!res.ok) throw new Error("Failed to generate draft");
      return res.json() as Promise<DraftResult>;
    },
  });

  return {
    draft: mutation.data,
    isLoading: mutation.isPending,
    generate: mutation.mutate,
    mutation,
  };
}

/**
 * Return type for the useRefineDraft hook.
 */
interface UseRefineDraftReturn {
  /** The refined draft result, if available */
  draft: DraftResult | undefined;
  /** Whether the draft is currently being refined */
  isLoading: boolean;
  /** Trigger draft refinement with user feedback */
  refine: (feedback: string) => void;
  /** The full mutation result object */
  mutation: UseMutationResult<DraftResult, Error, string>;
}

/**
 * Refine an existing AI draft with user feedback.
 */
export function useRefineDraft(
  threadId: string,
  feedback: string
): UseRefineDraftReturn {
  const mutation = useMutation({
    mutationFn: async (currentFeedback: string) => {
      // TODO: Implement API call — POST /api/ai/draft/refine
      const res = await fetch("/api/ai/draft/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, feedback: currentFeedback }),
      });
      if (!res.ok) throw new Error("Failed to refine draft");
      return res.json() as Promise<DraftResult>;
    },
  });

  return {
    draft: mutation.data,
    isLoading: mutation.isPending,
    refine: mutation.mutate,
    mutation,
  };
}
