"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setStatus("error");
      setError(errorParam);
      return;
    }

    if (!code) {
      setStatus("error");
      setError("No authorization code received");
      return;
    }

    async function handleCallback() {
      try {
        const response = await fetch(
          `/api/auth/oauth/callback?${searchParams.toString()}`,
        );

        if (!response.ok) {
          throw new Error("OAuth callback failed");
        }

        router.push("/inbox");
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    }

    handleCallback();
  }, [searchParams, router]);

  if (status === "error") {
    return (
      <div className="text-center">
        <h1 className="mb-4 text-2xl font-bold">Authentication Error</h1>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <h1 className="mb-4 text-2xl font-bold">Completing sign in...</h1>
      <p className="text-muted-foreground">
        Please wait while we verify your credentials.
      </p>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
