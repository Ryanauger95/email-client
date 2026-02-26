export const metadata = {
  title: "Connected Accounts - AI Email Client",
};

export default function AccountsSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Connected Accounts</h1>
      <p className="text-muted-foreground">
        Connect and manage your email accounts.
      </p>
      {/* TODO: Render list of connected accounts with connect/disconnect buttons */}
      <div className="rounded-lg border p-6">
        <p className="text-muted-foreground">Account management placeholder</p>
      </div>
    </div>
  );
}
