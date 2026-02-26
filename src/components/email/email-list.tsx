"use client";

import * as React from "react";
import { EmailListItem } from "./email-list-item";
import { Skeleton } from "@/components/ui/skeleton";

export interface EmailThread {
  id: string;
  subject: string;
  snippet: string;
  sender: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
  time: string;
  isRead: boolean;
  classification?: {
    category: "task" | "following" | "summary";
    confidence: number;
  };
}

export interface EmailListProps {
  threads: EmailThread[];
  loading?: boolean;
  onThreadClick?: (threadId: string) => void;
}

export function EmailList({ threads, loading, onThreadClick }: EmailListProps) {
  if (loading) {
    return (
      <div className="flex flex-col divide-y">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-muted-foreground">No emails to display</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y">
      {threads.map((thread) => (
        <EmailListItem
          key={thread.id}
          thread={thread}
          onClick={() => onThreadClick?.(thread.id)}
        />
      ))}
    </div>
  );
}
