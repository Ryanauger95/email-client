"use client";

import * as React from "react";
import { SummaryItem } from "./summary-item";
import { Skeleton } from "@/components/ui/skeleton";

export interface SummaryThread {
  id: string;
  subject: string;
  source: string;
  summary: string;
  time: string;
}

export interface SummaryListProps {
  threads?: SummaryThread[];
  loading?: boolean;
  onThreadClick?: (threadId: string) => void;
}

export function SummaryList({
  threads = [],
  loading,
  onThreadClick,
}: SummaryListProps) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-1/4" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <Skeleton className="h-3 w-12" />
          </div>
        ))}
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm font-medium text-foreground">No summaries</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Newsletters, automated emails, and pitches will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      <h3 className="text-sm font-medium text-muted-foreground">
        {threads.length} summar{threads.length !== 1 ? "ies" : "y"}
      </h3>
      <div className="space-y-1">
        {threads.map((thread) => (
          <SummaryItem
            key={thread.id}
            thread={thread}
            onClick={() => onThreadClick?.(thread.id)}
          />
        ))}
      </div>
    </div>
  );
}
