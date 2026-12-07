"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DASHBOARD_REFRESH_MS } from "@/lib/api/tournaments";
import { formatClock } from "@/lib/dates";

// Shows when the page was last updated. The ring counts down to the next
// refresh, then fills when new data arrives. Hover to see the exact update time.
export function RefreshTimer({
  updatedAt,
  onRefresh,
}: {
  updatedAt: number;
  onRefresh: () => Promise<unknown>;
}) {
  const [refreshing, setRefreshing] = useState(false);
  const updated = `Updated ${formatClock(updatedAt)}`;

  return (
    <Button
      variant="outline"
      title={updated}
      disabled={refreshing}
      onClick={() => {
        setRefreshing(true);
        onRefresh().finally(() => setRefreshing(false));
      }}
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        data-icon="inline-start"
        className="size-4 -rotate-90"
      >
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          strokeWidth="3"
          className="stroke-muted"
        />
        <circle
          key={updatedAt}
          cx="10"
          cy="10"
          r="8"
          fill="none"
          strokeWidth="3"
          pathLength={1}
          strokeDasharray={1}
          className="stroke-current motion-safe:animate-[refresh-ring_linear_forwards]"
          style={{ animationDuration: `${DASHBOARD_REFRESH_MS}ms` }}
        />
      </svg>
      {refreshing ? "Refreshing…" : "Refresh"}
      <span className="sr-only">. {updated}.</span>
    </Button>
  );
}
