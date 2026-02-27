"use client";

import * as React from "react";
import { ChevronDown, Paperclip } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { ThreadEmail } from "@/hooks/use-threads";

export interface ThreadMessageProps {
  email: ThreadEmail;
  defaultCollapsed?: boolean;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function parseRecipients(addresses: string[]): Array<{ name: string; email: string }> {
  return addresses.map((addr) => {
    const match = addr.match(/^(.+?)\s*<(.+?)>$/);
    if (match) {
      return { name: match[1].trim(), email: match[2].trim() };
    }
    return { name: addr, email: addr };
  });
}

export function ThreadMessage({ email, defaultCollapsed = false }: ThreadMessageProps) {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);

  const senderName = email.fromName || email.fromEmail;
  const initials = senderName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const toRecipients = parseRecipients(email.to);
  const ccRecipients = parseRecipients(email.cc);
  const nonInlineAttachments = email.attachments.filter((a) => !a.isInline);

  return (
    <div className="rounded-lg border border-border bg-background">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/30"
      >
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {senderName}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDate(email.receivedAt)}
            </span>
            {email.hasAttachments && (
              <Paperclip className="h-3 w-3 shrink-0 text-muted-foreground" />
            )}
          </div>
          {collapsed && (
            <p className="truncate text-xs text-muted-foreground">
              {email.snippet || ""}
            </p>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            collapsed && "-rotate-90"
          )}
        />
      </button>
      {!collapsed && (
        <div className="border-t border-border px-4 py-3">
          <div className="mb-3 space-y-0.5 text-xs text-muted-foreground">
            <div>
              <span className="font-medium">From:</span>{" "}
              {senderName}{" "}
              <span>&lt;{email.fromEmail}&gt;</span>
            </div>
            <div>
              <span className="font-medium">To:</span>{" "}
              {toRecipients.map((r) => r.name || r.email).join(", ")}
            </div>
            {ccRecipients.length > 0 && (
              <div>
                <span className="font-medium">Cc:</span>{" "}
                {ccRecipients.map((r) => r.name || r.email).join(", ")}
              </div>
            )}
          </div>

          {email.bodyHtml ? (
            <div
              className="prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
            />
          ) : (
            <div className="whitespace-pre-wrap text-sm text-foreground">
              {email.bodyText || ""}
            </div>
          )}

          {nonInlineAttachments.length > 0 && (
            <div className="mt-4 border-t border-border pt-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Attachments ({nonInlineAttachments.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {nonInlineAttachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-1.5"
                  >
                    <Paperclip className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-foreground">
                      {att.filename}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({formatFileSize(att.size)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
