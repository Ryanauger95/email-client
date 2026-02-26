import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ThreadActionsThread {
  id: string;
  subject: string;
}

export interface ThreadActionsClassification {
  category: "task" | "following" | "summary";
  confidence: number;
}

export interface ThreadActionsProps {
  thread: ThreadActionsThread;
  classification?: ThreadActionsClassification;
  onReply?: () => void;
  onForward?: () => void;
  onArchive?: () => void;
  onDelegate?: () => void;
  onMarkComplete?: () => void;
}

const classificationStyles: Record<string, string> = {
  task: "bg-amber-500/10 text-amber-600 border-amber-200",
  following: "bg-blue-500/10 text-blue-600 border-blue-200",
  summary: "bg-gray-500/10 text-gray-600 border-gray-200",
};

export function ThreadActions({
  thread,
  classification,
  onReply,
  onForward,
  onArchive,
  onDelegate,
  onMarkComplete,
}: ThreadActionsProps) {
  return (
    <div className="flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          {thread.subject}
        </h2>
        {classification && (
          <Badge
            variant="outline"
            className={cn(classificationStyles[classification.category])}
          >
            {classification.category}
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={onReply}>
          Reply
        </Button>
        <Button variant="ghost" size="sm" onClick={onForward}>
          Forward
        </Button>
        <Button variant="ghost" size="sm" onClick={onArchive}>
          Archive
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelegate}>
          Delegate
        </Button>
        <Button variant="ghost" size="sm" onClick={onMarkComplete}>
          Mark Complete
        </Button>
      </div>
    </div>
  );
}
