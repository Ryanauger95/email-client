"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface EmailAccount {
  id: string;
  email: string;
  provider: "gmail" | "outlook";
  connected: boolean;
  lastSyncedAt?: string;
}

export interface AccountSettingsProps {
  accounts?: EmailAccount[];
  onConnect?: (provider: "gmail" | "outlook") => void;
  onDisconnect?: (accountId: string) => void;
}

export function AccountSettings({
  accounts = [],
  onConnect,
  onDisconnect,
}: AccountSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Connected Accounts</CardTitle>
        <CardDescription>
          Manage your connected email accounts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {accounts.length > 0 && (
          <div className="space-y-3">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium">
                    {account.provider === "gmail" ? "G" : "O"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {account.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {account.provider === "gmail" ? "Gmail" : "Outlook"}
                      {account.lastSyncedAt &&
                        ` - Last synced ${account.lastSyncedAt}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200">
                    Connected
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDisconnect?.(account.id)}
                    className="text-destructive"
                  >
                    Disconnect
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onConnect?.("gmail")}
          >
            Connect Gmail
          </Button>
          <Button
            variant="outline"
            onClick={() => onConnect?.("outlook")}
          >
            Connect Outlook
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
