"use client";

import * as React from "react";
import { ThreadMessage } from "@/components/thread/thread-message";
import { ThreadActions } from "@/components/thread/thread-actions";
import { ComposeEditor } from "@/components/compose/compose-editor";
import { AiDraftPanel } from "@/components/compose/ai-draft-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useThread, useMarkThreadRead } from "@/hooks/use-threads";
import { useActiveAccount } from "@/hooks/use-accounts";
import type { Attachment } from "@/components/compose/attachment-picker";
import type { SuggestedFileRef } from "@/types/ai";

interface ThreadDetailViewProps {
  threadId: string;
}

export function ThreadDetailView({ threadId }: ThreadDetailViewProps) {
  const { data: thread, isLoading, error } = useThread(threadId);
  const markReadMutation = useMarkThreadRead();
  const { activeAccount } = useActiveAccount();
  const hasMarkedRead = React.useRef(false);
  const [draftContent, setDraftContent] = React.useState<string | undefined>();
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [sendError, setSendError] = React.useState<string | null>(null);

  // Mark thread as read on mount when data arrives
  React.useEffect(() => {
    if (thread && !thread.isRead && !hasMarkedRead.current) {
      hasMarkedRead.current = true;
      markReadMutation.mutate({ id: thread.id, isRead: true });
    }
  }, [thread, markReadMutation]);

  const handleAttachSuggested = (file: SuggestedFileRef) => {
    // Avoid duplicates
    if (attachments.some((a) => a.id === file.id)) return;
    setAttachments((prev) => [
      ...prev,
      {
        id: file.id,
        name: file.name,
        size: 0,
        type: file.mimeType,
        source: file.provider as "google_drive" | "onedrive",
        providerFileId: file.id,
        connectionId: file.connectionId,
      },
    ]);
  };

  const handleSend = async (data: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject: string;
    body: string;
    attachments?: Attachment[];
  }) => {
    if (!activeAccount) {
      setSendError("No active email account. Please connect one in Settings.");
      return;
    }
    setSendError(null);

    try {
      const cloudAttachments = (data.attachments ?? [])
        .filter((a) => a.source !== "local" && a.providerFileId)
        .map((a) => ({
          fileId: a.providerFileId!,
          connectionId: a.connectionId!,
          name: a.name,
          mimeType: a.type,
        }));

      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: activeAccount.id,
          to: data.to,
          cc: data.cc.length > 0 ? data.cc : undefined,
          bcc: data.bcc.length > 0 ? data.bcc : undefined,
          subject: data.subject || thread?.subject || "(no subject)",
          bodyHtml: `<div>${data.body.replace(/\n/g, "<br />")}</div>`,
          bodyText: data.body,
          replyToThreadId: threadId,
          ...(cloudAttachments.length > 0 ? { attachments: cloudAttachments } : {}),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error?.message || "Failed to send");
      }

      setDraftContent(undefined);
      setAttachments([]);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Failed to send");
    }
  };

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
      <div className="space-y-3 border-t border-border p-4">
        <AiDraftPanel
          threadId={threadId}
          onUseDraft={(draft) => setDraftContent(draft)}
          onAttachFile={handleAttachSuggested}
        />
        {sendError && (
          <p className="text-sm text-destructive">{sendError}</p>
        )}
        <ComposeEditor
          replyToThread={thread.id}
          onSend={handleSend}
          draftContent={draftContent}
          attachments={attachments}
          onAttachmentsChange={setAttachments}
        />
      </div>
    </div>
  );
}
