/**
 * AI Draft Hooks
 *
 * Custom hooks for generating and refining AI-powered
 * email draft replies using TanStack React Query mutations.
 */

"use client";

import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { DraftResult, DraftOptions } from "@/types/ai";

interface UseGenerateDraftReturn {
  draft: DraftResult | undefined;
  isLoading: boolean;
  generate: (options?: Partial<DraftOptions>) => void;
  mutation: UseMutationResult<DraftResult, Error, Partial<DraftOptions> | undefined>;
}

/**
 * Generate an AI draft reply for a given thread.
 */
export function useGenerateDraft(threadId: string): UseGenerateDraftReturn {
  const mutation = useMutation({
    mutationFn: async (options?: Partial<DraftOptions>) => {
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

interface RefineDraftInput {
  originalDraft: string;
  feedback: string;
  sectionsToChange?: Array<{ original: string; instruction: string }>;
}

interface UseRefineDraftReturn {
  draft: DraftResult | undefined;
  isLoading: boolean;
  refine: (input: RefineDraftInput) => void;
  mutation: UseMutationResult<DraftResult, Error, RefineDraftInput>;
}

/**
 * Refine an existing AI draft with user feedback.
 */
export function useRefineDraft(): UseRefineDraftReturn {
  const mutation = useMutation({
    mutationFn: async (input: RefineDraftInput) => {
      const res = await fetch("/api/ai/draft/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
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
