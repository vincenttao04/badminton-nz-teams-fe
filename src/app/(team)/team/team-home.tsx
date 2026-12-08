"use client";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useTeamSlots } from "@/lib/api/team";

import { SlotCard } from "./slot-card";

// The team's home: the round slot it can submit to or a note that none is open.
export function TeamHome() {
  const query = useTeamSlots();

  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;
  if (!query.data) return <SkeletonText lines={6} />;

  const { tournament_name, windows: slots } = query.data;
  return (
    <div className="space-y-6">
      <PageHeader title="Round slots" description={tournament_name} />
      {slots.length > 0 ? (
        slots.map((slot) => <SlotCard key={slot.id} slot={slot} />)
      ) : (
        <EmptyState
          title="No Round Slot is open"
          description="When an official opens a Round Slot for your team, it appears here and you can build your Tie Lineup."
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
