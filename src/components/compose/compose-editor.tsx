"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecipientInput } from "./recipient-input";
import { AttachmentPicker, type Attachment } from "./attachment-picker";

export interface ComposeEditorProps {
  initialContent?: string;
  replyToThread?: string;
  onSend?: (data: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject: string;
    body: string;
    attachments?: Attachment[];
  }) => void;
  /** Externally set body content (e.g. from AI draft) */
  draftContent?: string;
  /** Externally managed attachments */
  attachments?: Attachment[];
  onAttachmentsChange?: (attachments: Attachment[]) => void;
}

export function ComposeEditor({
  initialContent = "",
  replyToThread,
  onSend,
  draftContent,
  attachments,
  onAttachmentsChange,
}: ComposeEditorProps) {
  const [to, setTo] = React.useState<string[]>([]);
  const [cc, setCc] = React.useState<string[]>([]);
  const [bcc, setBcc] = React.useState<string[]>([]);
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState(initialContent);
  const [showCcBcc, setShowCcBcc] = React.useState(false);
  const [sending, setSending] = React.useState(false);

  // Apply draft content when it changes
  React.useEffect(() => {
    if (draftContent) {
      setBody(draftContent);
    }
  }, [draftContent]);

  const handleSend = async () => {
    setSending(true);
    try {
      onSend?.({ to, cc, bcc, subject, body, attachments });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col rounded-lg border bg-background">
      <div className="space-y-2 border-b p-4">
        <div className="flex items-center gap-2">
          <label className="w-12 shrink-0 text-sm text-muted-foreground">
            To
          </label>
          <RecipientInput
            value={to}
            onChange={setTo}
            placeholder="Recipients"
          />
          {!showCcBcc && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCcBcc(true)}
              className="shrink-0 text-xs text-muted-foreground"
            >
              Cc/Bcc
            </Button>
          )}
        </div>
        {showCcBcc && (
          <>
            <div className="flex items-center gap-2">
              <label className="w-12 shrink-0 text-sm text-muted-foreground">
                Cc
              </label>
              <RecipientInput
                value={cc}
                onChange={setCc}
                placeholder="Cc recipients"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-12 shrink-0 text-sm text-muted-foreground">
                Bcc
              </label>
              <RecipientInput
                value={bcc}
                onChange={setBcc}
                placeholder="Bcc recipients"
              />
            </div>
          </>
        )}
        {!replyToThread && (
          <div className="flex items-center gap-2">
            <label className="w-12 shrink-0 text-sm text-muted-foreground">
              Subject
            </label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        )}
      </div>
      <div className="min-h-[200px] flex-1 p-4">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your email..."
          className="h-full w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div className="space-y-2 border-t p-3">
        <AttachmentPicker
          attachments={attachments}
          onAttach={onAttachmentsChange}
        />
        <div className="flex items-center justify-end">
          <Button onClick={handleSend} disabled={sending} size="sm">
            {sending ? "Sending..." : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}
