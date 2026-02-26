import { Button } from "@/components/ui/button";

export interface FollowingItemProps {
  thread: {
    id: string;
    subject: string;
    snippet: string;
    participants: Array<{ name: string; email: string }>;
    latestActivity: string;
    time: string;
  };
  onClick?: () => void;
  onUnfollow?: () => void;
}

export function FollowingItem({
  thread,
  onClick,
  onUnfollow,
}: FollowingItemProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-background p-4 transition-colors hover:bg-muted/30">
      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
      </div>
      <button onClick={onClick} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {thread.subject}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {thread.participants.map((p) => p.name).join(", ")}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          Latest: {thread.latestActivity}
        </p>
      </button>
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-xs text-muted-foreground">{thread.time}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onUnfollow}
          className="text-muted-foreground"
        >
          Unfollow
        </Button>
      </div>
    </div>
  );
}
