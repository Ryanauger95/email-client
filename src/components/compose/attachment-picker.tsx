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
  /** Provider file ID for cloud files */
  providerFileId?: string;
  connectionId?: string;
}

export interface AttachmentPickerProps {
  onAttach?: (attachments: Attachment[]) => void;
  fileConnections?: FileConnection[];
  attachments?: Attachment[];
}

interface CloudSearchResult {
  id: string;
  providerFileId: string;
  name: string;
  path: string;
  mimeType: string;
  size: number;
  provider: string;
  connectionId: string;
}

export function AttachmentPicker({
  onAttach,
  fileConnections = [],
  attachments: externalAttachments,
}: AttachmentPickerProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [showSearch, setShowSearch] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<CloudSearchResult[]>([]);
  const [searching, setSearching] = React.useState(false);

  // Sync with external attachments
  const currentAttachments = externalAttachments ?? attachments;

  const updateAttachments = (updated: Attachment[]) => {
    if (!externalAttachments) setAttachments(updated);
    onAttach?.(updated);
  };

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

    updateAttachments([...currentAttachments, ...newAttachments]);
  };

  const handleRemove = (id: string) => {
    updateAttachments(currentAttachments.filter((a) => a.id !== id));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `/api/files/search?q=${encodeURIComponent(searchQuery.trim())}&limit=10`,
      );
      if (!res.ok) return;
      const data = await res.json();
      setSearchResults(
        (data.results ?? []).map((r: { file: CloudSearchResult }) => r.file),
      );
    } finally {
      setSearching(false);
    }
  };

  const handleAttachCloud = (file: CloudSearchResult) => {
    // Avoid duplicates
    if (currentAttachments.some((a) => a.providerFileId === file.providerFileId)) return;

    const newAttachment: Attachment = {
      id: file.id,
      name: file.name,
      size: file.size,
      type: file.mimeType,
      source: file.provider as "google_drive" | "onedrive",
      providerFileId: file.providerFileId,
      connectionId: file.connectionId,
    };
    updateAttachments([...currentAttachments, newAttachment]);
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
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
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          Upload
        </Button>
        {fileConnections.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSearch(!showSearch)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            Cloud Files
          </Button>
        )}
      </div>

      {showSearch && (
        <div className="rounded-md border bg-background p-3 space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search your files..."
              className="flex-1 rounded-md border bg-background px-3 py-1.5 text-sm"
              autoFocus
            />
            <Button onClick={handleSearch} size="sm" disabled={searching}>
              {searching ? "..." : "Search"}
            </Button>
          </div>
          {searchResults.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1">
              {searchResults.map((file) => (
                <button
                  key={file.id}
                  onClick={() => handleAttachCloud(file)}
                  className="flex w-full items-center justify-between rounded px-2 py-1.5 text-xs hover:bg-muted"
                >
                  <span className="truncate">{file.name}</span>
                  <span className="shrink-0 text-muted-foreground ml-2">
                    {formatSize(file.size)}
                  </span>
                </button>
              ))}
            </div>
          )}
          {searchResults.length === 0 && searchQuery && !searching && (
            <p className="text-xs text-muted-foreground py-1">No files found.</p>
          )}
        </div>
      )}

      {currentAttachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {currentAttachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-1.5 text-xs"
            >
              <span className="truncate max-w-[150px]">{attachment.name}</span>
              <span className="text-muted-foreground">
                {formatSize(attachment.size)}
              </span>
              {attachment.source !== "local" && (
                <span className="rounded bg-muted px-1 text-[10px] text-muted-foreground">
                  {attachment.source === "google_drive" ? "Drive" : "OneDrive"}
                </span>
              )}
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
