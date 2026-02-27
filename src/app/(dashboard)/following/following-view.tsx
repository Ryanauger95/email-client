"use client";

import { Eye } from "lucide-react";
import { ClassifiedThreadView } from "../classified-thread-view";

export function FollowingView() {
  return (
    <ClassifiedThreadView
      classification="following"
      emptyIcon={Eye}
      emptyTitle="Nothing to follow"
      emptyDescription="Conversations you are tracking will appear here"
    />
  );
}
