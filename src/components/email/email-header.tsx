import { Button } from "@/components/ui/button";

export interface EmailHeaderProps {
  subject: string;
  participants: Array<{ name: string; email: string }>;
  onReply?: () => void;
  onForward?: () => void;
  onArchive?: () => void;
  onStar?: () => void;
}

export function EmailHeader({
  subject,
  participants,
  onReply,
  onForward,
  onArchive,
  onStar,
}: EmailHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b px-6 py-3">
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg font-semibold text-foreground">
          {subject}
        </h2>
        <p className="truncate text-xs text-muted-foreground">
          {participants.map((p) => p.name || p.email).join(", ")}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon" onClick={onReply} title="Reply">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={onForward} title="Forward">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/></svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={onArchive} title="Archive">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
        </Button>
        <Button variant="ghost" size="icon" onClick={onStar} title="Star">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </Button>
      </div>
    </div>
  );
}
