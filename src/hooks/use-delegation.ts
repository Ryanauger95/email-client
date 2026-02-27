/**
 * Delegation Hooks
 *
 * Custom hooks for managing email delegations to direct reports,
 * including creation, approval, and AI-powered suggestions.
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
  Delegation,
  DelegationStatus,
  DelegationSuggestion,
  CreateDelegationParams,
} from "@/types/delegation";

const DELEGATIONS_QUERY_KEY = "delegations";

interface DelegationFilters {
  status?: DelegationStatus;
  limit?: number;
  offset?: number;
}

/**
 * Fetch a list of delegations with optional filters.
 */
export function useDelegations(
  filters?: DelegationFilters,
): UseQueryResult<Delegation[]> {
  return useQuery({
    queryKey: [DELEGATIONS_QUERY_KEY, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.limit) params.set("limit", String(filters.limit));
      if (filters?.offset) params.set("offset", String(filters.offset));

      const res = await fetch(`/api/delegation?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch delegations");
      return res.json() as Promise<Delegation[]>;
    },
  });
}

/**
 * Fetch a single delegation by ID.
 */
export function useDelegation(
  id: string | undefined,
): UseQueryResult<Delegation> {
  return useQuery({
    queryKey: [DELEGATIONS_QUERY_KEY, id],
    queryFn: async () => {
      const res = await fetch(`/api/delegation/${id}`);
      if (!res.ok) throw new Error("Failed to fetch delegation");
      return res.json() as Promise<Delegation>;
    },
    enabled: !!id,
  });
}

/**
 * Create a new delegation.
 */
export function useCreateDelegation(): UseMutationResult<
  Delegation,
  Error,
  CreateDelegationParams
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateDelegationParams) => {
      const res = await fetch("/api/delegation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("Failed to create delegation");
      return res.json() as Promise<Delegation>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DELEGATIONS_QUERY_KEY] });
    },
  });
}

/**
 * Approve a delegation and send the delegation email.
 */
export function useApproveDelegation(
  id: string,
): UseMutationResult<Delegation, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/delegation/${id}/approve`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to approve delegation");
      return res.json() as Promise<Delegation>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DELEGATIONS_QUERY_KEY] });
    },
  });
}

/**
 * Get an AI-powered suggestion for who to delegate a thread to.
 */
export function useSuggestDelegate(
  threadId: string,
): UseMutationResult<DelegationSuggestion, Error, void> {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/suggest-delegate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId }),
      });
      if (!res.ok) throw new Error("Failed to get delegation suggestion");
      return res.json() as Promise<DelegationSuggestion>;
    },
  });
}
