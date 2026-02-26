"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export interface OAuthButtonsProps {
  mode?: "connect" | "login";
}

export function OAuthButtons({ mode = "connect" }: OAuthButtonsProps) {
  const [loading, setLoading] = React.useState<string | null>(null);

  const handleOAuth = (provider: "gmail" | "outlook") => {
    setLoading(provider);
    window.location.href = `/api/auth/oauth/${provider}`;
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        className="w-full justify-start gap-3"
        onClick={() => handleOAuth("gmail")}
        disabled={loading !== null}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        {loading === "gmail"
          ? "Connecting..."
          : mode === "connect"
            ? "Connect Gmail"
            : "Continue with Gmail"}
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start gap-3"
        onClick={() => handleOAuth("outlook")}
        disabled={loading !== null}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        {loading === "outlook"
          ? "Connecting..."
          : mode === "connect"
            ? "Connect Outlook"
            : "Continue with Outlook"}
      </Button>
    </div>
  );
}
