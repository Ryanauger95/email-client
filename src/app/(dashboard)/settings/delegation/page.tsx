export const metadata = {
  title: "Delegation Settings - AI Email Client",
};

export default function DelegationSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Direct Reports</h1>
      <p className="text-muted-foreground">
        Manage your direct reports for email delegation.
      </p>
      {/* TODO: Render direct reports list with add/edit/remove functionality */}
      <div className="rounded-lg border p-6">
        <p className="text-muted-foreground">Direct reports management placeholder</p>
      </div>
    </div>
  );
}
