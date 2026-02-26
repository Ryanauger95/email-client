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

// TODO: Replace placeholder fetchers with real API calls
// TODO: Add real-time delegation status updates via WebSocket

const DELEGATIONS_QUERY_KEY = "delegations";

/**
 * Filters for querying delegations.
 */
interface DelegationFilters {
  status?: DelegationStatus;
  delegateId?: string;
  limit?: number;
  offset?: number;
}

/**
 * Fetch a list of delegations with optional filters.
 */
export function useDelegations(
  filters?: DelegationFilters
): UseQueryResult<Delegation[]> {
  return useQuery({
    queryKey: [DELEGATIONS_QUERY_KEY, filters],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/delegation?filters=...
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.delegateId) params.set("delegateId", filters.delegateId);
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
  id: string | undefined
): UseQueryResult<Delegation> {
  return useQuery({
    queryKey: [DELEGATIONS_QUERY_KEY, id],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/delegation/:id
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
      // TODO: Implement API call — POST /api/delegation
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
 * Approve (or reject) a delegation.
 */
export function useApproveDelegation(
  id: string
): UseMutationResult<void, Error, boolean> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (approved: boolean) => {
      // TODO: Implement API call — POST /api/delegation/:id/approve
      const res = await fetch(`/api/delegation/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      if (!res.ok) throw new Error("Failed to approve delegation");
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
  threadId: string
): UseQueryResult<DelegationSuggestion> {
  return useQuery({
    queryKey: ["delegation-suggestion", threadId],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/ai/suggest-delegate?threadId=...
      const res = await fetch(
        `/api/ai/suggest-delegate?threadId=${threadId}`
      );
      if (!res.ok) throw new Error("Failed to fetch delegation suggestion");
      return res.json() as Promise<DelegationSuggestion>;
    },
    enabled: !!threadId,
  });
}
