"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export interface AiConfig {
  provider: "openai" | "anthropic" | "custom";
  apiKey: string;
  model: string;
}

export interface AiSettingsProps {
  config?: AiConfig;
  onSave?: (config: AiConfig) => void;
}

const providers = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "custom", label: "Custom" },
] as const;

const modelOptions: Record<string, string[]> = {
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
  anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-20241022"],
  custom: [],
};

export function AiSettings({ config, onSave }: AiSettingsProps) {
  const [provider, setProvider] = React.useState<AiConfig["provider"]>(
    config?.provider ?? "openai"
  );
  const [apiKey, setApiKey] = React.useState(config?.apiKey ?? "");
  const [model, setModel] = React.useState(config?.model ?? "");
  const [testing, setTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<"success" | "error" | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/settings/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey, model }),
      });
      setTestResult(res.ok ? "success" : "error");
    } catch {
      setTestResult("error");
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    onSave?.({ provider, apiKey, model });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Configuration</CardTitle>
        <CardDescription>
          Configure your LLM provider for AI-powered features.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Provider
          </label>
          <select
            value={provider}
            onChange={(e) =>
              setProvider(e.target.value as AiConfig["provider"])
            }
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
            placeholder="sk-..."
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Model
          </label>
          {modelOptions[provider]?.length > 0 ? (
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
          ) : (
            <Input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Model name"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleTestConnection}
            disabled={testing || !apiKey}
          >
            {testing ? "Testing..." : "Test Connection"}
          </Button>
          {testResult === "success" && (
            <span className="text-xs text-green-600">Connection successful</span>
          )}
          {testResult === "error" && (
            <span className="text-xs text-destructive">Connection failed</span>
          )}
        </div>
        <Button onClick={handleSave} disabled={!provider || !apiKey}>
          Save Configuration
        </Button>
      </CardContent>
    </Card>
  );
}
