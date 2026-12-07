"use client";

import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { RefreshTimer } from "@/components/refresh-timer";
import { StatusBadge } from "@/components/status-badge";
import { isNotFound } from "@/lib/api/errors";
import { useDashboard, useTournament } from "@/lib/api/tournaments";
import { formatDuration } from "@/lib/dates";
import { slotName, slotWindow } from "@/lib/slots";
import { useNow } from "@/lib/use-now";

import { CloseSlotDialog } from "./close-slot-dialog";
import { ExtendCutOffDialog, ReopenSlotDialog } from "./cut-off-dialogs";
import { DeleteSlotDialog } from "./delete-slot-dialog";
import { DescriptionDialog } from "./description-dialog";
import { ManageTeamsDialog } from "./manage-teams-dialog";
import { SubmissionsTable } from "./submissions-table";

export function SlotDetail({
  tournamentId,
  slotId,
}: {
  tournamentId: string;
  slotId: string;
}) {
  const tournament = useTournament(tournamentId);
  const dashboard = useDashboard(tournamentId);
  const now = useNow();
  const backLink = (
    <BackLink href={`/tournaments/${tournamentId}`}>
      {tournament.data?.name ?? "Tournament"}
    </BackLink>
  );

  const error = tournament.error ?? dashboard.error;
  if (error && !isNotFound(error)) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState
          title="This round slot could not be loaded"
          message="Check your connection and try again. Submissions already received are safe."
          onRetry={() => {
            tournament.refetch();
            dashboard.refetch();
          }}
        />
      </div>
    );
  }
  if (!error && !dashboard.data) return <SkeletonText lines={6} />;

  // A 404 (or a slot that is not in this tournament) lands here.
  const slots = dashboard.data?.slots ?? [];
  const index = slots.findIndex(({ id }) => id === slotId);
  if (index === -1) {
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="Round slot not found"
          description="It may belong to another tournament, or the link may be wrong."
        />
      </div>
    );
  }

  const slot = slots[index];
  const name = slotName(index);
  const closesAt = slot.closes_at ? Date.parse(slot.closes_at) : null;
  const countdown =
    slot.status === "open" && closesAt && now !== null && closesAt > now
      ? ` ${formatDuration(closesAt - now)} to cut-off.`
      : "";
  // A slot that has not opened can be deleted; once open it can only be closed.
  const upcoming = now !== null && Date.parse(slot.opens_at) > now;

  return (
    <div className="space-y-6">
      {backLink}
      <PageHeader
        title={name}
        badge={<StatusBadge status={slot.status} />}
        description={
          <>
            {slot.description ? (
              <span className="text-foreground block">{slot.description}</span>
            ) : null}
            {`${slotWindow(slot, now)}${countdown}`}
          </>
        }
        actions={
          slot.status === "open" ? (
            <>
              <RefreshTimer
                updatedAt={dashboard.dataUpdatedAt}
                onRefresh={() => dashboard.refetch()}
              />
              <ExtendCutOffDialog
                tournamentId={tournamentId}
                slotId={slot.id}
                name={name}
                cutOff={slot.closes_at}
              />
              <ManageTeamsDialog
                tournamentId={tournamentId}
                slot={slot}
                name={name}
              />
              <DescriptionDialog
                tournamentId={tournamentId}
                slotId={slot.id}
                name={name}
                description={slot.description}
              />
              {upcoming ? (
                <DeleteSlotDialog
                  tournamentId={tournamentId}
                  slotId={slot.id}
                  name={name}
                />
              ) : (
                <CloseSlotDialog
                  tournamentId={tournamentId}
                  slot={slot}
                  name={name}
                />
              )}
            </>
          ) : (
            <ReopenSlotDialog
              tournamentId={tournamentId}
              slotId={slot.id}
              name={name}
            />
          )
        }
      />
      <SubmissionsTable slot={slot} />
    </div>
  );
}
