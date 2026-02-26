"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export interface FileConnection {
  id: string;
  provider: "google_drive" | "onedrive";
  label: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  source: "local" | "google_drive" | "onedrive";
}

export interface AttachmentPickerProps {
  onAttach?: (attachments: Attachment[]) => void;
  fileConnections?: FileConnection[];
}

export function AttachmentPicker({
  onAttach,
  fileConnections = [],
}: AttachmentPickerProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);

  const handleLocalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = Array.from(files).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      type: file.type,
      source: "local" as const,
    }));

    const updated = [...attachments, ...newAttachments];
    setAttachments(updated);
    onAttach?.(updated);
  };

  const handleRemove = (id: string) => {
    const updated = attachments.filter((a) => a.id !== id);
    setAttachments(updated);
    onAttach?.(updated);
  };

  const handleCloudPick = (_provider: "google_drive" | "onedrive") => {
    // Placeholder: would open cloud file picker
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleLocalUpload}
          className="hidden"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          Upload File
        </Button>
        {fileConnections.map((conn) => (
          <Button
            key={conn.id}
            variant="outline"
            size="sm"
            onClick={() => handleCloudPick(conn.provider)}
          >
            {conn.label}
          </Button>
        ))}
      </div>
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-1.5 text-xs"
            >
              <span className="truncate max-w-[150px]">{attachment.name}</span>
              <span className="text-muted-foreground">
                {formatSize(attachment.size)}
              </span>
              <button
                onClick={() => handleRemove(attachment.id)}
                className="text-muted-foreground hover:text-foreground"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
