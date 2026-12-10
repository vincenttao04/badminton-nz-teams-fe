"use client";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useTeamLineupWindows } from "@/lib/api/team";

import { LineupWindowCard } from "./window-card";

// The team's home: the Lineup Window it can submit to or a note that none is open.
export function TeamHome() {
  const query = useTeamLineupWindows();

  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;
  if (!query.data) return <SkeletonText lines={6} />;

  const { tournament_name, windows } = query.data;
  return (
    <div className="space-y-6">
      <PageHeader title="Lineup Windows" description={tournament_name} />
      {windows.length > 0 ? (
        windows.map((lineupWindow) => (
          <LineupWindowCard key={lineupWindow.id} lineupWindow={lineupWindow} />
        ))
      ) : (
        <EmptyState
          title="No Lineup Window is open"
          description="When an official opens a Lineup Window for your team, it appears here and you can build your Tie Lineup."
          action={
            <Button variant="outline" onClick={() => query.refetch()}>
              Check again
            </Button>
          }
        />
      )}
    </div>
  );
}
