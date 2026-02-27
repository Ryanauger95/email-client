"use client";

import { SearchBar } from "./search-bar";
import { AccountSwitcher } from "./account-switcher";
import { ThemeToggle } from "@/components/settings/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export interface HeaderUser {
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface HeaderAccount {
  id: string;
  email: string;
  provider: "gmail" | "outlook";
}

export interface HeaderProps {
  user?: HeaderUser;
  accounts?: HeaderAccount[];
  currentAccountId?: string;
  onSearch?: (query: string) => void;
  onAccountSwitch?: (accountId: string) => void;
  onSignOut?: () => void;
}

export function Header({
  user,
  accounts = [],
  currentAccountId,
  onSearch,
  onAccountSwitch,
  onSignOut,
}: HeaderProps) {
  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "?";

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-4">
      <div className="flex flex-1 items-center gap-4">
        <SearchBar onSearch={onSearch} />
      </div>
      <div className="flex items-center gap-2">
        <AccountSwitcher
          accounts={accounts}
          currentAccountId={currentAccountId}
          onSwitch={onAccountSwitch}
        />
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {user && (
              <>
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium text-foreground">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem asChild>
              <a href="/settings">Settings</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
