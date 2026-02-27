"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGenerateDraft, useRefineDraft } from "@/hooks/use-ai-draft";
import type { SuggestedFileRef } from "@/types/ai";

export interface AiDraftPanelProps {
  threadId: string;
  onUseDraft?: (draft: string) => void;
  onAttachFile?: (file: SuggestedFileRef) => void;
}

export function AiDraftPanel({ threadId, onUseDraft, onAttachFile }: AiDraftPanelProps) {
  const { draft, isLoading, generate } = useGenerateDraft(threadId);
  const { refine, isLoading: isRefining } = useRefineDraft();
  const [feedback, setFeedback] = React.useState("");

  const handleRefine = () => {
    if (!draft || !feedback.trim()) return;
    refine({
      originalDraft: draft.body,
      feedback: feedback.trim(),
    });
    setFeedback("");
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
        {!draft && !isLoading && (
          <Button
            onClick={() => generate()}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Generate Draft
          </Button>
        )}

        {(isLoading || isRefining) && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        )}

        {draft && !isLoading && !isRefining && (
          <>
            <div className="whitespace-pre-wrap rounded-md border bg-muted/30 p-3 text-sm text-foreground">
              {draft.body}
            </div>

            {draft.alternatives && draft.alternatives.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Alternatives:</p>
                {draft.alternatives.map((alt, i) => (
                  <div key={i} className="rounded border p-2 text-xs">
                    <span className="text-muted-foreground line-through">{alt.original}</span>
                    {" → "}
                    <span>{alt.alternative}</span>
                  </div>
                ))}
              </div>
            )}

            {draft.suggestedFiles && draft.suggestedFiles.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Suggested attachments:</p>
                {draft.suggestedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between rounded border px-2.5 py-1.5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted-foreground"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
                      <span className="truncate">{file.name}</span>
                      <span className="shrink-0 text-muted-foreground">
                        {file.provider === "google_drive" ? "Drive" : "OneDrive"}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => onAttachFile?.(file)}
                    >
                      Attach
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button
                onClick={() => onUseDraft?.(draft.body)}
                size="sm"
                className="flex-1"
              >
                Use Draft
              </Button>
              <Button
                onClick={() => generate()}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Regenerate
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                placeholder="Refine: e.g. make it more formal..."
                className="flex-1 rounded-md border bg-background px-3 py-1.5 text-sm"
              />
              <Button
                onClick={handleRefine}
                variant="secondary"
                size="sm"
                disabled={!feedback.trim()}
              >
                Refine
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
