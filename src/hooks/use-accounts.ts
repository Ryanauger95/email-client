/**
 * Account Hooks
 *
 * Custom hooks for managing connected email accounts
 * (Gmail, Outlook, etc.) using TanStack React Query.
 */

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { EmailAccount } from "@/types/email";

// TODO: Replace placeholder fetchers with real API calls
// TODO: Add OAuth flow triggering for account connection
// TODO: Store active account selection in localStorage or Zustand

const ACCOUNTS_QUERY_KEY = "accounts";

/**
 * Fetch all connected email accounts for the current user.
 */
export function useAccounts(): UseQueryResult<EmailAccount[]> {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/accounts
      const res = await fetch("/api/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      return res.json() as Promise<EmailAccount[]>;
    },
  });
}

/**
 * Fetch a single connected email account by ID.
 */
export function useAccount(
  id: string | undefined
): UseQueryResult<EmailAccount> {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY, id],
    queryFn: async () => {
      // TODO: Implement API call — GET /api/accounts/:id
      const res = await fetch(`/api/accounts/${id}`);
      if (!res.ok) throw new Error("Failed to fetch account");
      return res.json() as Promise<EmailAccount>;
    },
    enabled: !!id,
  });
}

/**
 * Disconnect (remove) a linked email account.
 */
export function useDisconnectAccount(
  id: string
): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // TODO: Implement API call — DELETE /api/accounts/:id
      const res = await fetch(`/api/accounts/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to disconnect account");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ACCOUNTS_QUERY_KEY] });
    },
  });
}

/**
 * Get the currently active (selected) account.
 * Falls back to the first account if none is explicitly selected.
 */
export function useActiveAccount(): UseQueryResult<EmailAccount | null> {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY, "active"],
    queryFn: async () => {
      // TODO: Implement logic to retrieve the active account
      // For now, fetch all accounts and return the first one
      const res = await fetch("/api/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      const accounts = (await res.json()) as EmailAccount[];
      return accounts[0] ?? null;
    },
  });
}
