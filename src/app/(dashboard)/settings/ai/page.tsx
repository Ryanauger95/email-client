import { AiSettings } from "@/components/settings/ai-settings";
import { ProfileStatus } from "@/components/settings/profile-status";

export const metadata = {
  title: "AI Settings - AI Email Client",
};

export default function AISettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Configuration</h1>
        <p className="text-muted-foreground">
          Configure your LLM provider, API keys, and AI behavior preferences.
        </p>
      </div>
      <AiSettings />
      <ProfileStatus />
    </div>
  );
}
