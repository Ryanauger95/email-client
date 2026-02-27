"use client";

import * as React from "react";
import { ThreadMessage } from "./thread-message";
import { ThreadActions } from "./thread-actions";
import { ComposeEditor } from "@/components/compose/compose-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { useThread, useMarkThreadRead } from "@/hooks/use-threads";

export interface ThreadViewProps {
  threadId: string;
}

export function ThreadView({ threadId }: ThreadViewProps) {
  const { data: thread, isLoading, error } = useThread(threadId);
  const markReadMutation = useMarkThreadRead();
  const hasMarkedRead = React.useRef(false);

  // Mark thread as read on mount when data is available
  React.useEffect(() => {
    if (thread && !thread.isRead && !hasMarkedRead.current) {
      hasMarkedRead.current = true;
      markReadMutation.mutate({ id: thread.id, isRead: true });
    }
  }, [thread, markReadMutation]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <div className="mt-4 space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="flex items-center justify-center p-16">
        <p className="text-sm text-muted-foreground">
          {error ? error.message : "Thread not found"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ThreadActions thread={thread} />
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-4">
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
