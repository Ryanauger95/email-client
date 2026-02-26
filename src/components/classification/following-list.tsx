"use client";

import * as React from "react";
import { FollowingItem } from "./following-item";
import { Skeleton } from "@/components/ui/skeleton";

export interface FollowingThread {
  id: string;
  subject: string;
  snippet: string;
  participants: Array<{ name: string; email: string }>;
  latestActivity: string;
  time: string;
}

export interface FollowingListProps {
  threads?: FollowingThread[];
  loading?: boolean;
  onThreadClick?: (threadId: string) => void;
  onUnfollow?: (threadId: string) => void;
}

export function FollowingList({
  threads = [],
  loading,
  onThreadClick,
  onUnfollow,
}: FollowingListProps) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border p-4">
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
        <p className="text-sm font-medium text-foreground">Nothing to follow</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Threads you are CC&apos;d on will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      <h3 className="text-sm font-medium text-muted-foreground">
        {threads.length} thread{threads.length !== 1 ? "s" : ""} you&apos;re following
      </h3>
      <div className="space-y-2">
        {threads.map((thread) => (
          <FollowingItem
            key={thread.id}
            thread={thread}
            onClick={() => onThreadClick?.(thread.id)}
            onUnfollow={() => onUnfollow?.(thread.id)}
          />
        ))}
      </div>
    </div>
  );
}
