"use client";

import { useRouter } from "next/navigation";
import {
  Reply,
  Forward,
  Archive,
  Star,
  ArrowLeft,
  MailOpen,
  MailCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  useArchiveThread,
  useStarThread,
  useMarkThreadRead,
  type ThreadDetail,
} from "@/hooks/use-threads";

export interface ThreadActionsProps {
  thread: ThreadDetail;
  onReply?: () => void;
  onForward?: () => void;
}

const classificationStyles: Record<string, string> = {
  task: "bg-amber-500/10 text-amber-600 border-amber-200 dark:text-amber-400 dark:border-amber-800",
  following: "bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-800",
  summary: "bg-gray-500/10 text-gray-600 border-gray-200 dark:text-gray-400 dark:border-gray-700",
};

export function ThreadActions({
  thread,
  onReply,
  onForward,
}: ThreadActionsProps) {
  const router = useRouter();
  const archiveMutation = useArchiveThread();
  const starMutation = useStarThread();
  const markReadMutation = useMarkThreadRead();

  const handleArchive = () => {
    archiveMutation.mutate(
      { id: thread.id, isArchived: !thread.isArchived },
      {
        onSuccess: () => {
          if (!thread.isArchived) {
            router.push("/inbox");
          }
        },
      }
    );
  };

  const handleStar = () => {
    starMutation.mutate({ id: thread.id, isStarred: !thread.isStarred });
  };

  const handleToggleRead = () => {
    markReadMutation.mutate({ id: thread.id, isRead: !thread.isRead });
  };

  return (
    <div className="flex items-center justify-between border-b border-border px-4 py-3">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          title="Go back"
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="truncate text-lg font-semibold text-foreground">
          {thread.subject || "(no subject)"}
        </h2>
        {thread.classification && (
          <Badge
            variant="outline"
            className={cn(
              classificationStyles[thread.classification.category]
            )}
          >
            {thread.classification.category}
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={onReply} title="Reply">
          <Reply className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onForward} title="Forward">
          <Forward className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleToggleRead}
          title={thread.isRead ? "Mark unread" : "Mark read"}
        >
          {thread.isRead ? (
            <MailOpen className="h-4 w-4" />
          ) : (
            <MailCheck className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleArchive}
          title={thread.isArchived ? "Unarchive" : "Archive"}
          disabled={archiveMutation.isPending}
        >
          <Archive className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleStar}
          title={thread.isStarred ? "Unstar" : "Star"}
          disabled={starMutation.isPending}
        >
          <Star
            className={cn(
              "h-4 w-4",
              thread.isStarred && "fill-yellow-400 text-yellow-400"
            )}
          />
        </Button>
      </div>
    </div>
  );
}
