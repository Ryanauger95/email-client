export interface SummaryItemProps {
  thread: {
    id: string;
    subject: string;
    source: string;
    summary: string;
    time: string;
  };
  onClick?: () => void;
}

export function SummaryItem({ thread, onClick }: SummaryItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-start gap-3 rounded-lg border bg-background px-4 py-3 text-left transition-colors hover:bg-muted/30"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {thread.source}
          </span>
        </div>
        <p className="mt-0.5 truncate text-sm text-foreground">
          {thread.subject}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {thread.summary}
        </p>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {thread.time}
      </span>
    </button>
  );
}
