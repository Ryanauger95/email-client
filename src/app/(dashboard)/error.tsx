"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error.message || "Failed to load this page."}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button onClick={reset} variant="outline" size="sm">
            Try again
          </Button>
          <Button onClick={() => window.location.href = "/inbox"} size="sm">
            Go to Inbox
          </Button>
        </div>
      </div>
    </div>
  );
}
