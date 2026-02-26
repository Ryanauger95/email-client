"use client";

import * as React from "react";
import { TaskItem } from "./task-item";
import { Skeleton } from "@/components/ui/skeleton";

export interface TaskThread {
  id: string;
  subject: string;
  snippet: string;
  sender: { name: string; email: string };
  time: string;
  classification: {
    category: "task";
    confidence: number;
    suggestedAction?: "reply" | "delegate";
  };
}

export interface TaskListProps {
  threads?: TaskThread[];
  loading?: boolean;
  onThreadClick?: (threadId: string) => void;
  onComplete?: (threadId: string) => void;
}

export function TaskList({
  threads = [],
  loading,
  onThreadClick,
  onComplete,
}: TaskListProps) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border p-4">
            <Skeleton className="h-5 w-5 rounded" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm font-medium text-foreground">All caught up</p>
        <p className="mt-1 text-xs text-muted-foreground">
          No pending tasks in your inbox.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      <h3 className="text-sm font-medium text-muted-foreground">
        {threads.length} pending task{threads.length !== 1 ? "s" : ""}
      </h3>
      <div className="space-y-2">
        {threads.map((thread) => (
          <TaskItem
            key={thread.id}
            thread={thread}
            classification={thread.classification}
            onClick={() => onThreadClick?.(thread.id)}
            onComplete={() => onComplete?.(thread.id)}
          />
        ))}
      </div>
    </div>
  );
}
