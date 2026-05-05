"use client";

import { ActivityFeedPanel } from "@/components/activity/ActivityFeedPanel";

export function ActivityFeedCard() {
  return <ActivityFeedPanel limit={8} compact />;
}
