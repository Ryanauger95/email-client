import { SettingsForm } from "./settings-form";

export const metadata = {
  title: "Settings - AI Email Client",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">General Settings</h1>
        <p className="text-muted-foreground">
          Manage your account preferences and application settings.
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}
