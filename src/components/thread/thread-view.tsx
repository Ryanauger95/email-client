"use client";

import * as React from "react";
import { ThreadMessage } from "./thread-message";
import { ThreadActions } from "./thread-actions";
import { ComposeEditor } from "@/components/compose/compose-editor";
import { Skeleton } from "@/components/ui/skeleton";
import type { EmailMessage } from "@/components/email/email-detail";

export interface ThreadData {
  id: string;
  subject: string;
  messages: EmailMessage[];
  classification?: {
    category: "task" | "following" | "summary";
    confidence: number;
  };
}

export interface ThreadViewProps {
  threadId: string;
}

export function ThreadView({ threadId }: ThreadViewProps) {
  const [thread, setThread] = React.useState<ThreadData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchThread = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/threads/${threadId}`);
        if (res.ok) {
          const data = await res.json();
          setThread(data);
        }
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    };

    fetchThread();
  }, [threadId]);

  if (loading) {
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

  if (!thread) {
    return (
      <div className="flex items-center justify-center p-16">
        <p className="text-sm text-muted-foreground">Thread not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ThreadActions thread={thread} classification={thread.classification} />
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-4">
          {thread.messages.map((message) => (
            <ThreadMessage key={message.id} email={message} />
          ))}
        </div>
      </div>
      <div className="border-t p-4">
        <ComposeEditor replyToThread={thread.id} />
      </div>
    </div>
  );
}
