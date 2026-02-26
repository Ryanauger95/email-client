"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface FileStorageConnection {
  id: string;
  provider: "google_drive" | "onedrive";
  email: string;
  indexStatus: "idle" | "indexing" | "indexed" | "error";
  indexedFiles?: number;
  lastIndexedAt?: string;
}

export interface FileConnectionSettingsProps {
  connections?: FileStorageConnection[];
  onConnect?: (provider: "google_drive" | "onedrive") => void;
  onDisconnect?: (connectionId: string) => void;
  onReindex?: (connectionId: string) => void;
}

const providerLabels: Record<string, string> = {
  google_drive: "Google Drive",
  onedrive: "OneDrive",
};

const statusStyles: Record<string, { label: string; className: string }> = {
  idle: { label: "Not indexed", className: "bg-gray-500/10 text-gray-600 border-gray-200" },
  indexing: { label: "Indexing...", className: "bg-blue-500/10 text-blue-600 border-blue-200" },
  indexed: { label: "Indexed", className: "bg-green-500/10 text-green-600 border-green-200" },
  error: { label: "Error", className: "bg-red-500/10 text-red-600 border-red-200" },
};

export function FileConnectionSettings({
  connections = [],
  onConnect,
  onDisconnect,
  onReindex,
}: FileConnectionSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>File Storage</CardTitle>
        <CardDescription>
          Connect your cloud storage so AI can use your files as context when
          drafting replies.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {connections.length > 0 && (
          <div className="space-y-3">
            {connections.map((conn) => {
              const status = statusStyles[conn.indexStatus];
              return (
                <div
                  key={conn.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {providerLabels[conn.provider]}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {conn.email}
                    </p>
                    {conn.indexedFiles !== undefined && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {conn.indexedFiles} files indexed
                        {conn.lastIndexedAt && ` - Last: ${conn.lastIndexedAt}`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={status.className}>
                      {status.label}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onReindex?.(conn.id)}
                      disabled={conn.indexStatus === "indexing"}
                    >
                      Reindex
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDisconnect?.(conn.id)}
                      className="text-destructive"
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onConnect?.("google_drive")}
          >
            Connect Google Drive
          </Button>
          <Button
            variant="outline"
            onClick={() => onConnect?.("onedrive")}
          >
            Connect OneDrive
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
