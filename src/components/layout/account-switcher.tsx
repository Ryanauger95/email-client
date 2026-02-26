"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface SwitcherAccount {
  id: string;
  email: string;
  provider: "gmail" | "outlook";
}

export interface AccountSwitcherProps {
  accounts?: SwitcherAccount[];
  currentAccountId?: string;
  onSwitch?: (accountId: string) => void;
}

export function AccountSwitcher({
  accounts = [],
  currentAccountId,
  onSwitch,
}: AccountSwitcherProps) {
  const currentAccount = accounts.find((a) => a.id === currentAccountId);

  if (accounts.length === 0) {
    return null;
  }

  const getInitial = (email: string) => {
    return email.charAt(0).toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Avatar className="h-5 w-5">
            <AvatarFallback className="text-[10px]">
              {currentAccount ? getInitial(currentAccount.email) : "?"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-xs sm:inline-block">
            {currentAccount?.email ?? "Select account"}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {accounts.map((account) => (
          <DropdownMenuItem
            key={account.id}
            onClick={() => onSwitch?.(account.id)}
            className={cn(
              "flex items-center gap-2",
              account.id === currentAccountId && "bg-muted"
            )}
          >
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-[10px]">
                {getInitial(account.email)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{account.email}</p>
              <p className="text-[10px] text-muted-foreground">
                {account.provider === "gmail" ? "Gmail" : "Outlook"}
              </p>
            </div>
            {account.id === currentAccountId && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-primary"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
