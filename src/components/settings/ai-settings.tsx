"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

type ProviderType = "openai" | "anthropic" | "google";

const providers: { value: ProviderType; label: string }[] = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google AI (Gemini)" },
];

const modelOptions: Record<ProviderType, string[]> = {
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
  anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-20241022"],
  google: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash"],
};

interface LlmConfig {
  id: string;
  provider: string;
  model: string | null;
  isDefault: boolean;
  isActive: boolean;
}

export function AiSettings() {
  const [provider, setProvider] = React.useState<ProviderType>("openai");
  const [apiKey, setApiKey] = React.useState("");
  const [model, setModel] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [configs, setConfigs] = React.useState<LlmConfig[]>([]);
  const [message, setMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Load existing configs on mount
  React.useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings/llm");
        if (res.ok) {
          const data = await res.json();
          setConfigs(data.configs ?? []);
          // Pre-select the default config's provider if one exists
          const defaultConfig = (data.configs ?? []).find(
            (c: LlmConfig) => c.isDefault,
          );
          if (defaultConfig) {
            setProvider(defaultConfig.provider as ProviderType);
            setModel(defaultConfig.model ?? "");
          }
        }
      } catch {
        // Silently fail — user will see empty state
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/settings/llm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          apiKey,
          model: model || modelOptions[provider]?.[0] || provider,
          isDefault: true,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessage({ type: "success", text: "Configuration saved successfully" });
        setApiKey("");
        // Refresh configs
        const refreshRes = await fetch("/api/settings/llm");
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          setConfigs(refreshData.configs ?? []);
        } else {
          // Update locally
          setConfigs((prev) => {
            const existing = prev.findIndex(
              (c) => c.provider === data.config.provider,
            );
            const updated: LlmConfig = {
              id: data.config.id,
              provider: data.config.provider,
              model: data.config.model,
              isDefault: data.config.isDefault,
              isActive: data.config.isActive,
            };
            if (existing >= 0) {
              const next = [...prev];
              next[existing] = updated;
              return next;
            }
            return [...prev, updated];
          });
        }
      } else {
        const data = await res.json();
        setMessage({
          type: "error",
          text: data.error?.message ?? "Failed to save configuration",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to save configuration" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="h-9 rounded bg-muted" />
            <div className="h-9 rounded bg-muted" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Configuration</CardTitle>
          <CardDescription>
            Configure your LLM provider and API key for AI-powered features
            like email classification, draft generation, and delegation matching.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Provider
            </label>
            <select
              value={provider}
              onChange={(e) => {
                const p = e.target.value as ProviderType;
                setProvider(p);
                setModel(modelOptions[p]?.[0] ?? "");
              }}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {providers.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              API Key
            </label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                provider === "openai"
                  ? "sk-..."
                  : provider === "anthropic"
                    ? "sk-ant-..."
                    : "AI..."
              }
            />
            <p className="text-xs text-muted-foreground">
              Your API key is encrypted at rest and never exposed after saving.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Select a model</option>
              {modelOptions[provider].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {message && (
            <p
              className={`text-sm ${message.type === "success" ? "text-green-600" : "text-destructive"}`}
            >
              {message.text}
            </p>
          )}

          <Button onClick={handleSave} disabled={saving || !apiKey}>
            {saving ? "Saving..." : "Save Configuration"}
          </Button>
        </CardContent>
      </Card>

      {configs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Configured Providers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {configs.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <div>
                    <span className="font-medium capitalize">
                      {c.provider}
                    </span>
                    {c.model && (
                      <span className="ml-2 text-sm text-muted-foreground">
                        ({c.model})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {c.isDefault && (
                      <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        Default
                      </span>
                    )}
                    {c.isActive && (
                      <span className="rounded bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600">
                        Active
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
