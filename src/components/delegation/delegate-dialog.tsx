"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export interface DelegateSuggestion {
  delegateName: string;
  delegateEmail: string;
  reason: string;
  draftMessage: string;
}

export interface DelegateDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  thread: {
    id: string;
    subject: string;
  };
  suggestion?: DelegateSuggestion;
  onApprove?: (data: { delegateEmail: string; message: string }) => void;
  onCancel?: () => void;
}

export function DelegateDialog({
  open,
  onOpenChange,
  thread,
  suggestion,
  onApprove,
  onCancel,
}: DelegateDialogProps) {
  const [delegateEmail, setDelegateEmail] = React.useState(
    suggestion?.delegateEmail ?? ""
  );
  const [message, setMessage] = React.useState(
    suggestion?.draftMessage ?? ""
  );
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (suggestion) {
      setDelegateEmail(suggestion.delegateEmail);
      setMessage(suggestion.draftMessage);
    }
  }, [suggestion]);

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      onApprove?.({ delegateEmail, message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Delegate Task</DialogTitle>
          <DialogDescription>
            Delegate &quot;{thread.subject}&quot; to a team member.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {suggestion && (
            <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
              AI suggests delegating to{" "}
              <span className="font-medium text-foreground">
                {suggestion.delegateName}
              </span>
              : {suggestion.reason}
            </div>
          )}
          <div className="space-y-2">
            <label
              htmlFor="delegateEmail"
              className="text-sm font-medium text-foreground"
            >
              Delegate to
            </label>
            <Input
              id="delegateEmail"
              type="email"
              value={delegateEmail}
              onChange={(e) => setDelegateEmail(e.target.value)}
              placeholder="colleague@company.com"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="message"
              className="text-sm font-medium text-foreground"
            >
              Message
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="Add a message for the delegate..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleApprove} disabled={submitting || !delegateEmail}>
            {submitting ? "Delegating..." : "Approve & Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
