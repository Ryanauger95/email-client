"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmailList } from "@/components/email/email-list";
import { useThreads, type ThreadFilters } from "@/hooks/use-threads";
import { useActiveAccount } from "@/hooks/use-accounts";
import type { LucideIcon } from "lucide-react";

interface ClassifiedThreadViewProps {
  /** The classification category to filter by */
  classification: string;
  /** Empty state icon */
  emptyIcon: LucideIcon;
  /** Empty state title */
  emptyTitle: string;
  /** Empty state description */
  emptyDescription: string;
}

export function ClassifiedThreadView({
  classification,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyDescription,
}: ClassifiedThreadViewProps) {
  const router = useRouter();
  const { activeAccountId, accounts, setActiveAccountId } = useActiveAccount();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filters: ThreadFilters = {
    page,
    limit: 25,
    classification,
    isArchived: false,
  };

  if (activeAccountId) {
    filters.accountId = activeAccountId;
  }

  if (debouncedSearch) {
    filters.search = debouncedSearch;
  }

  const { data, isLoading, error } = useThreads(filters);

  const handleThreadClick = (threadId: string) => {
    router.push(`/thread/${threadId}`);
  };

  const threads = data?.threads ?? [];
  const pagination = data?.pagination;

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
      {/* Toolbar */}
      <div className="flex items-center gap-3 border-b border-border p-3">
        {accounts.length > 1 && (
          <select
            value={activeAccountId ?? ""}
            onChange={(e) =>
              setActiveAccountId(e.target.value || null)
            }
            className="rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
          >
            <option value="">All accounts</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.email}
              </option>
            ))}
          </select>
        )}

        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Thread list */}
      <div className="flex-1 overflow-y-auto">
        {error ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-destructive">
              Failed to load. Please try again.
            </p>
          </div>
        ) : threads.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <EmptyIcon className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm font-medium text-foreground">
              {debouncedSearch ? "No results found" : emptyTitle}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debouncedSearch
                ? "Try adjusting your search terms"
                : emptyDescription}
            </p>
          </div>
        ) : (
          <EmailList
            threads={threads}
            loading={isLoading}
            onThreadClick={handleThreadClick}
          />
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-2">
          <p className="text-xs text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
            {pagination.total === 1 ? "thread" : "threads"})
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={pagination.page >= pagination.totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
