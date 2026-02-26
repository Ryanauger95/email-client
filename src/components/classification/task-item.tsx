import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface TaskItemProps {
  thread: {
    id: string;
    subject: string;
    snippet: string;
    sender: { name: string; email: string };
    time: string;
  };
  classification: {
    category: "task";
    confidence: number;
    suggestedAction?: "reply" | "delegate";
  };
  onClick?: () => void;
  onComplete?: () => void;
}

export function TaskItem({
  thread,
  classification,
  onClick,
  onComplete,
}: TaskItemProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-background p-4 transition-colors hover:bg-muted/30">
      <button
        onClick={onComplete}
        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-white"
        title="Mark complete"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      </button>
      <button onClick={onClick} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {thread.subject}
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {thread.sender.name} - {thread.snippet}
        </p>
      </button>
      <div className="flex shrink-0 items-center gap-2">
        {classification.suggestedAction && (
          <Badge
            variant="outline"
            className="bg-amber-500/10 text-amber-600 border-amber-200 text-[10px]"
          >
            {classification.suggestedAction === "reply" ? "Reply" : "Delegate"}
          </Badge>
        )}
        <span className="text-xs text-muted-foreground">{thread.time}</span>
        <Button variant="ghost" size="sm" onClick={onComplete}>
          Complete
        </Button>
      </div>
    </div>
  );
}
