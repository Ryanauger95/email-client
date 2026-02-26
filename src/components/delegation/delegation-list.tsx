"use client";

import * as React from "react";
import { DelegationStatus } from "./delegation-status";
import { Skeleton } from "@/components/ui/skeleton";

export interface Delegation {
  id: string;
  threadId: string;
  threadSubject: string;
  delegateEmail: string;
  delegateName: string;
  status: "pending" | "approved" | "sent" | "completed";
  createdAt: string;
}

export interface DelegationListProps {
  delegations?: Delegation[];
  loading?: boolean;
  onDelegationClick?: (delegationId: string) => void;
}

export function DelegationList({
  delegations = [],
  loading,
  onDelegationClick,
}: DelegationListProps) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border p-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (delegations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm font-medium text-foreground">No delegations</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Delegated tasks will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      <h3 className="text-sm font-medium text-muted-foreground">
        {delegations.length} delegation{delegations.length !== 1 ? "s" : ""}
      </h3>
      <div className="space-y-2">
        {delegations.map((delegation) => (
          <button
            key={delegation.id}
            onClick={() => onDelegationClick?.(delegation.id)}
            className="flex w-full items-center gap-3 rounded-lg border bg-background p-4 text-left transition-colors hover:bg-muted/30"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {delegation.threadSubject}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Delegated to {delegation.delegateName} ({delegation.delegateEmail})
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {delegation.createdAt}
              </p>
            </div>
            <DelegationStatus status={delegation.status} />
          </button>
        ))}
      </div>
    </div>
  );
}
