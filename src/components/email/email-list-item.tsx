"use client";

import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ThreadListItem } from "@/hooks/use-threads";

export interface EmailListItemProps {
  thread: ThreadListItem;
  onClick?: () => void;
}

const classificationColors: Record<string, string> = {
  task: "bg-amber-500/10 text-amber-600 border-amber-200 dark:text-amber-400 dark:border-amber-800",
  following: "bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-800",
  summary: "bg-gray-500/10 text-gray-600 border-gray-200 dark:text-gray-400 dark:border-gray-700",
};

function formatRelativeTime(dateString: string | null): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getSenderInitials(name: string | null, email: string): string {
  if (name) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return email.slice(0, 2).toUpperCase();
}

function getSenderDisplay(thread: ThreadListItem): { name: string; email: string } {
  const latestEmail = thread.latestEmail;
  if (latestEmail) {
    return {
      name: latestEmail.fromName || latestEmail.fromEmail,
      email: latestEmail.fromEmail,
    };
  }
  // Fallback to first participant
  const firstParticipant = thread.participants[0] || "Unknown";
  return { name: firstParticipant, email: firstParticipant };
}

export function EmailListItem({ thread, onClick }: EmailListItemProps) {
  const sender = getSenderDisplay(thread);
  const initials = getSenderInitials(
    thread.latestEmail?.fromName ?? null,
    sender.email
  );
  const timeDisplay = formatRelativeTime(
    thread.latestEmail?.receivedAt ?? thread.lastMessageAt
  );

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-4 p-4 text-left transition-colors hover:bg-muted/50",
        !thread.isRead && "bg-muted/30"
      )}
    >
      <Avatar className="mt-0.5 h-10 w-10 shrink-0">
        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-sm",
              !thread.isRead ? "font-semibold text-foreground" : "text-foreground"
            )}
          >
            {sender.name}
          </span>
          {thread.messageCount > 1 && (
            <span className="shrink-0 text-xs text-muted-foreground">
              ({thread.messageCount})
            </span>
          )}
          {thread.isStarred && (
            <Star className="h-3.5 w-3.5 shrink-0 fill-yellow-400 text-yellow-400" />
          )}
          {thread.classification && (
            <Badge
              variant="outline"
              className={cn(
                "shrink-0 text-[10px]",
                classificationColors[thread.classification.category]
              )}
            >
              {thread.classification.category}
            </Badge>
          )}
        </div>
        <p
          className={cn(
            "truncate text-sm",
            !thread.isRead ? "font-medium text-foreground" : "text-foreground"
          )}
        >
          {thread.subject || "(no subject)"}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {thread.snippet || thread.latestEmail?.snippet || ""}
        </p>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {timeDisplay}
      </span>
    </button>
  );
}
