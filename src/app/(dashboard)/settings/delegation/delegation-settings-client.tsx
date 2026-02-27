"use client";

import * as React from "react";
import { DelegationSettings } from "@/components/settings/delegation-settings";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface DirectReport {
  id: string;
  name: string;
  email: string;
  role: string;
  description: string;
}

export function DelegationSettingsClient() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["direct-reports"],
    queryFn: async () => {
      const res = await fetch("/api/direct-reports");
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      return json.directReports as DirectReport[];
    },
  });

  const addMutation = useMutation({
    mutationFn: async (report: Omit<DirectReport, "id">) => {
      const res = await fetch("/api/direct-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      if (!res.ok) throw new Error("Failed to add");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["direct-reports"] });
    },
  });

  const editMutation = useMutation({
    mutationFn: async (report: DirectReport) => {
      const res = await fetch(`/api/direct-reports/${report.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      if (!res.ok) throw new Error("Failed to update");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["direct-reports"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/direct-reports/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["direct-reports"] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Direct Reports</h1>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <DelegationSettings
      reports={data ?? []}
      onAdd={(report) => addMutation.mutate(report)}
      onEdit={(report) => editMutation.mutate(report)}
      onRemove={(id) => removeMutation.mutate(id)}
    />
  );
}
