"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface AiDraftPanelProps {
  threadId: string;
  onUseDraft?: (draft: string) => void;
}

export function AiDraftPanel({ threadId, onUseDraft }: AiDraftPanelProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const generateDraft = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate draft");
      }

      const data = await res.json();
      setDraft(data.draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-dashed">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          AI Draft Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!draft && !loading && (
          <Button
            onClick={generateDraft}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Generate Draft
          </Button>
        )}

        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        )}

        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {draft && !loading && (
          <>
            <div className="rounded-md border bg-muted/30 p-3 text-sm text-foreground">
              {draft}
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => onUseDraft?.(draft)}
                size="sm"
                className="flex-1"
              >
                Use Draft
              </Button>
              <Button
                onClick={generateDraft}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Regenerate
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
