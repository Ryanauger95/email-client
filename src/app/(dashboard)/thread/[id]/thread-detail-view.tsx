"use client";

import * as React from "react";
import { ThreadMessage } from "@/components/thread/thread-message";
import { ThreadActions } from "@/components/thread/thread-actions";
import { ComposeEditor } from "@/components/compose/compose-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { useThread, useMarkThreadRead } from "@/hooks/use-threads";

interface ThreadDetailViewProps {
  threadId: string;
}

export function ThreadDetailView({ threadId }: ThreadDetailViewProps) {
  const { data: thread, isLoading, error } = useThread(threadId);
  const markReadMutation = useMarkThreadRead();
  const hasMarkedRead = React.useRef(false);

  // Mark thread as read on mount when data arrives
  React.useEffect(() => {
    if (thread && !thread.isRead && !hasMarkedRead.current) {
      hasMarkedRead.current = true;
      markReadMutation.mutate({ id: thread.id, isRead: true });
    }
  }, [thread, markReadMutation]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-2/3" />
        </div>
        <div className="mt-4 space-y-4">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="flex items-center justify-center p-16">
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">
            Thread not found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error ? error.message : "This thread may have been deleted or moved."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ThreadActions thread={thread} />
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 p-4">
          {thread.emails.map((email, index) => (
            <ThreadMessage
              key={email.id}
              email={email}
              defaultCollapsed={index < thread.emails.length - 1}
            />
          ))}
        </div>
      </div>
      <div className="border-t border-border p-4">
        <ComposeEditor replyToThread={thread.id} />
      </div>
    </div>
  );
}
