"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface ProfileResponse {
  profile: {
    status: string;
    emailsAnalyzed: number;
    lastAnalyzedAt: string | null;
    styleSummary: string | null;
    confidence: number | null;
    commonPhrases: string[];
    toneAnalysis: {
      formalityScore?: number;
      toneLabels?: string[];
      greetingStyles?: string[];
      signOffStyles?: string[];
    } | null;
  } | null;
  status: string;
}

const statusLabels: Record<string, { label: string; color: string }> = {
  not_started: { label: "Not Started", color: "text-muted-foreground" },
  pending: { label: "Pending", color: "text-muted-foreground" },
  building: { label: "Building...", color: "text-amber-600" },
  ready: { label: "Ready", color: "text-green-600" },
  stale: { label: "Stale", color: "text-orange-600" },
};

export function ProfileStatus() {
  const [data, setData] = React.useState<ProfileResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [rebuilding, setRebuilding] = React.useState(false);
  const [message, setMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchProfile = React.useCallback(async () => {
    try {
      const res = await fetch("/api/ai/profile");
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Poll while building
  React.useEffect(() => {
    if (data?.status !== "building") return;
    const interval = setInterval(fetchProfile, 5000);
    return () => clearInterval(interval);
  }, [data?.status, fetchProfile]);

  const handleRebuild = async () => {
    setRebuilding(true);
    setMessage(null);
    try {
      const res = await fetch("/api/ai/profile", { method: "POST" });
      if (res.ok) {
        setMessage({ type: "success", text: "Profile build started" });
        await fetchProfile();
      } else {
        const d = await res.json();
        setMessage({
          type: "error",
          text: d.error?.message ?? "Failed to start rebuild",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to start rebuild" });
    } finally {
      setRebuilding(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="h-16 rounded bg-muted" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const profile = data?.profile;
  const status = data?.status ?? "not_started";
  const statusInfo = statusLabels[status] ?? statusLabels.not_started;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>AI Writing Profile</CardTitle>
            <CardDescription>
              Your writing style profile is built from your sent emails and
              used to generate drafts that match your voice.
            </CardDescription>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${statusInfo.color}`}
          >
            {statusInfo.label}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile && status === "ready" ? (
          <>
            {profile.styleSummary && (
              <div className="rounded-md bg-muted/50 p-3">
                <p className="text-sm italic text-foreground">
                  &quot;{profile.styleSummary}&quot;
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Emails Analyzed</p>
                <p className="font-medium">{profile.emailsAnalyzed}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Confidence</p>
                <p className="font-medium">
                  {profile.confidence != null
                    ? `${Math.round(profile.confidence * 100)}%`
                    : "N/A"}
                </p>
              </div>
              {profile.toneAnalysis?.formalityScore != null && (
                <div>
                  <p className="text-muted-foreground">Formality</p>
                  <p className="font-medium">
                    {profile.toneAnalysis.formalityScore > 0.7
                      ? "Formal"
                      : profile.toneAnalysis.formalityScore > 0.4
                        ? "Moderate"
                        : "Casual"}
                  </p>
                </div>
              )}
              {profile.lastAnalyzedAt && (
                <div>
                  <p className="text-muted-foreground">Last Updated</p>
                  <p className="font-medium">
                    {new Date(profile.lastAnalyzedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            {profile.toneAnalysis?.toneLabels &&
              profile.toneAnalysis.toneLabels.length > 0 && (
                <div>
                  <p className="mb-1 text-sm text-muted-foreground">
                    Tone
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {profile.toneAnalysis.toneLabels.map((label) => (
                      <span
                        key={label}
                        className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {profile.commonPhrases.length > 0 && (
              <div>
                <p className="mb-1 text-sm text-muted-foreground">
                  Common Phrases
                </p>
                <div className="flex flex-wrap gap-1">
                  {profile.commonPhrases.slice(0, 8).map((phrase) => (
                    <span
                      key={phrase}
                      className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {phrase}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : status === "building" ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
            Analyzing your sent emails to build your writing profile...
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No profile built yet. Click below to analyze your sent emails and
            build a writing style profile.
          </p>
        )}

        {message && (
          <p
            className={`text-sm ${message.type === "success" ? "text-green-600" : "text-destructive"}`}
          >
            {message.text}
          </p>
        )}

        <Button
          onClick={handleRebuild}
          disabled={rebuilding || status === "building"}
          variant={status === "ready" ? "outline" : "default"}
        >
          {rebuilding
            ? "Starting..."
            : status === "ready"
              ? "Rebuild Profile"
              : "Build Profile"}
        </Button>
      </CardContent>
    </Card>
  );
}
