"use client";

import { CheckSquare } from "lucide-react";
import { ClassifiedThreadView } from "../classified-thread-view";

export function TasksView() {
  return (
    <ClassifiedThreadView
      classification="task"
      emptyIcon={CheckSquare}
      emptyTitle="No tasks"
      emptyDescription="Emails requiring your action will appear here"
    />
  );
}
