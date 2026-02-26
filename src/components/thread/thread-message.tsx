"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { EmailMessage } from "@/components/email/email-detail";

export interface ThreadMessageProps {
  email: EmailMessage;
}

export function ThreadMessage({ email }: ThreadMessageProps) {
  const [collapsed, setCollapsed] = React.useState(false);

  const initials = email.from.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="rounded-lg border bg-background">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/30"
      >
        <Avatar className="h-8 w-8">
          {email.from.avatarUrl && (
            <AvatarImage src={email.from.avatarUrl} alt={email.from.name} />
          )}
          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {email.from.name}
            </span>
            <span className="text-xs text-muted-foreground">{email.date}</span>
          </div>
          {collapsed && (
            <p className="truncate text-xs text-muted-foreground">
              {/* Show first line of email as preview when collapsed */}
              Click to expand message
            </p>
          )}
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            collapsed && "-rotate-90"
          )}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {!collapsed && (
        <div className="border-t px-4 py-3">
          <div className="mb-3 text-xs text-muted-foreground">
            <span>
              To: {email.to.map((r) => r.name || r.email).join(", ")}
            </span>
            {email.cc && email.cc.length > 0 && (
              <span className="ml-2">
                Cc: {email.cc.map((r) => r.name || r.email).join(", ")}
              </span>
            )}
          </div>
          <div
            className="prose prose-sm max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
          />
        </div>
      )}
    </div>
  );
}
