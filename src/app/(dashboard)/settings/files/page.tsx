export const metadata = {
  title: "File Storage - AI Email Client",
};

export default function FilesSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">File Storage Connections</h1>
      <p className="text-muted-foreground">
        Connect and manage your file storage providers (Google Drive, Dropbox, etc.).
      </p>
      {/* TODO: Render file storage connection list with connect/disconnect */}
      <div className="rounded-lg border p-6">
        <p className="text-muted-foreground">File storage connections placeholder</p>
      </div>
    </div>
  );
}
