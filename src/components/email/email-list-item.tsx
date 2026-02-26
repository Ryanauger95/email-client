import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EmailThread } from "./email-list";

export interface EmailListItemProps {
  thread: EmailThread;
  onClick?: () => void;
}

const classificationColors: Record<string, string> = {
  task: "bg-amber-500/10 text-amber-600 border-amber-200",
  following: "bg-blue-500/10 text-blue-600 border-blue-200",
  summary: "bg-gray-500/10 text-gray-600 border-gray-200",
};

export function EmailListItem({ thread, onClick }: EmailListItemProps) {
  const initials = thread.sender.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-4 p-4 text-left transition-colors hover:bg-muted/50",
        !thread.isRead && "bg-muted/30"
      )}
    >
      <Avatar className="mt-0.5 h-10 w-10 shrink-0">
        {thread.sender.avatarUrl && (
          <AvatarImage src={thread.sender.avatarUrl} alt={thread.sender.name} />
        )}
        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-sm",
              !thread.isRead && "font-semibold text-foreground"
            )}
          >
            {thread.sender.name}
          </span>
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
          {thread.subject}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {thread.snippet}
        </p>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {thread.time}
      </span>
    </button>
  );
}
