"use client";

import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { RefreshTimer } from "@/components/refresh-timer";
import { Skeleton } from "@/components/ui/skeleton";
import { isNotFound } from "@/lib/api/errors";
import {
  useDashboard,
  useTournament,
  useTournamentTeams,
} from "@/lib/api/tournaments";
import { formatDateRange } from "@/lib/dates";
import { matchesPerTie } from "@/lib/events";
import { slotName, splitSlots } from "@/lib/slots";

import { ClosedSlots } from "./closed-slots";
import { CurrentSlot } from "./current-slot";
import { OpenSlotDialog } from "./open-slot-dialog";

// One tournament at a glance: the open slot (usually one) in detail, or the
// most recent slot when none is open, with closed slots below as history.
export function TournamentDashboard({
  tournamentId,
}: {
  tournamentId: string;
}) {
  const tournament = useTournament(tournamentId);
  const dashboard = useDashboard(tournamentId);
  const teams = useTournamentTeams(tournamentId);

  const error = tournament.error ?? dashboard.error;
  if (error) {
    return isNotFound(error) ? (
      <EmptyState
        title="Tournament not found"
        description="It may have been removed, or the link may be wrong."
        action={<BackLink href="/tournaments">Tournaments</BackLink>}
      />
    ) : (
      <ErrorState
        onRetry={() => {
          tournament.refetch();
          dashboard.refetch();
        }}
      />
    );
  }
  if (!tournament.data || !dashboard.data) return <DashboardSkeleton />;

  const { name, starts_at, ends_at } = tournament.data;
  const slots = dashboard.data.windows.map((slot, index) => ({
    ...slot,
    name: slotName(index),
  }));
  const { current, closed } = splitSlots(slots);
  const description = [
    formatDateRange(starts_at, ends_at),
    `Tie Format: ${matchesPerTie(tournament.data)} matches`,
    teams.data && `${teams.data.length} teams`,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <div className="space-y-6">
      <BackLink href="/tournaments">Tournaments</BackLink>
      <PageHeader
        title={name}
        description={`${description}.`}
        actions={
          <>
            {current.some((slot) => slot.status === "open") ? (
              <RefreshTimer
                updatedAt={dashboard.dataUpdatedAt}
                onRefresh={() => dashboard.refetch()}
              />
            ) : null}
            <OpenSlotDialog
              tournamentId={tournamentId}
              slotCount={slots.length}
            />
          </>
        }
      />
      {slots.length === 0 ? (
        <EmptyState
          title="No round slots yet"
          description="Open a round slot when the draw for the next round is known."
        />
      ) : (
        <>
          {current.map((slot) => (
            <CurrentSlot
              key={slot.id}
              tournamentId={tournamentId}
              slot={slot}
            />
          ))}
          {closed.length > 0 ? (
            <ClosedSlots tournamentId={tournamentId} slots={closed} />
          ) : null}
        </>
      )}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full max-w-xl" />
      <Skeleton className="h-72" />
      <Skeleton className="h-40" />
    </div>
  );
}
