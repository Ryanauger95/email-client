/**
 * Account Hooks
 *
 * Custom hooks for managing connected email accounts
 * (Gmail, Outlook, etc.) using TanStack React Query.
 * Includes active account selection backed by Zustand.
 */

"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query";
import { useEmailStore } from "@/stores/email-store";

interface AccountListItem {
  id: string;
  provider: string;
  email: string;
  displayName: string | null;
  isActive: boolean;
  lastSyncAt: string | null;
  createdAt: string;
}

interface AccountsResponse {
  accounts: AccountListItem[];
}

const ACCOUNTS_QUERY_KEY = "accounts";

/**
 * Fetch all connected email accounts for the current user.
 */
export function useAccounts(): UseQueryResult<AccountListItem[]> {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY],
    queryFn: async () => {
      const res = await fetch("/api/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      const data = (await res.json()) as AccountsResponse;
      return data.accounts;
    },
  });
}

/**
 * Fetch a single connected email account by ID.
 */
export function useAccount(id: string | undefined): UseQueryResult<AccountListItem> {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY, id],
    queryFn: async () => {
      const res = await fetch(`/api/accounts/${id}`);
      if (!res.ok) throw new Error("Failed to fetch account");
      const data = await res.json();
      return (data.account ?? data) as AccountListItem;
    },
    enabled: !!id,
  });
}

/**
 * Disconnect (remove) a linked email account.
 */
export function useDisconnectAccount(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (accountId: string) => {
      const res = await fetch(`/api/accounts/${accountId}`, {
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
 * Hook to get/set the currently active (selected) account.
 * Uses the Zustand email store for persistence.
 * Falls back to the first account if none is explicitly selected.
 */
export function useActiveAccount() {
  const { activeAccountId, setActiveAccountId } = useEmailStore();
  const { data: accounts, isLoading } = useAccounts();

  const activeAccount =
    accounts?.find((a) => a.id === activeAccountId) ??
    accounts?.[0] ??
    null;

  return {
    activeAccount,
    activeAccountId: activeAccount?.id ?? null,
    setActiveAccountId,
    accounts: accounts ?? [],
    isLoading,
  };
}

export type { AccountListItem };
