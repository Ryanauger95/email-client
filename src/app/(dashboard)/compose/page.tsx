"use client";

import { ComposeEditor } from "@/components/dashboard/compose-editor";

export default function ComposePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Compose</h1>
      <ComposeEditor />
    </div>
  );
}
