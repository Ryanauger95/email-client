export const metadata = {
  title: "AI Settings - AI Email Client",
};

export default function AISettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">AI Configuration</h1>
      <p className="text-muted-foreground">
        Configure your LLM provider, API keys, and AI behavior preferences.
      </p>
      {/* TODO: Render AI/LLM configuration form (provider, model, API key) */}
      <div className="rounded-lg border p-6">
        <p className="text-muted-foreground">AI configuration placeholder</p>
      </div>
    </div>
  );
}
