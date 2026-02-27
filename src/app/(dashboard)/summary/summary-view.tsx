"use client";

import { BarChart3 } from "lucide-react";
import { ClassifiedThreadView } from "../classified-thread-view";

export function SummaryView() {
  return (
    <ClassifiedThreadView
      classification="summary"
      emptyIcon={BarChart3}
      emptyTitle="No summaries"
      emptyDescription="FYI emails and newsletters will appear here"
    />
  );
}
