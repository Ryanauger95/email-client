"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export interface DirectReport {
  id: string;
  name: string;
  email: string;
  role: string;
  description: string;
}

export interface DelegationSettingsProps {
  reports?: DirectReport[];
  onAdd?: (report: Omit<DirectReport, "id">) => void;
  onEdit?: (report: DirectReport) => void;
  onRemove?: (reportId: string) => void;
}

export function DelegationSettings({
  reports = [],
  onAdd,
  onEdit,
  onRemove,
}: DelegationSettingsProps) {
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    role: "",
    description: "",
  });

  const resetForm = () => {
    setForm({ name: "", email: "", role: "", description: "" });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onEdit?.({ id: editingId, ...form });
    } else {
      onAdd?.(form);
    }
    resetForm();
  };

  const handleEdit = (report: DirectReport) => {
    setForm({
      name: report.name,
      email: report.email,
      role: report.role,
      description: report.description,
    });
    setEditingId(report.id);
    setShowForm(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Direct Reports</CardTitle>
        <CardDescription>
          Manage people you can delegate tasks to. The AI uses this list to
          suggest the right person for each task.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {reports.length > 0 && (
          <div className="space-y-2">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {report.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {report.email} - {report.role}
                  </p>
                  {report.description && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {report.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(report)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove?.(report.id)}
                    className="text-destructive"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showForm ? (
          <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">
                  Name
                </label>
                <Input
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">
                  Email
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="email@company.com"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">
                  Role
                </label>
                <Input
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                  placeholder="e.g., Designer, Engineer"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">
                  Description
                </label>
                <Input
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Brief description of responsibilities"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm">
                {editingId ? "Update" : "Add"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <Button
            variant="outline"
            onClick={() => setShowForm(true)}
          >
            Add Direct Report
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
