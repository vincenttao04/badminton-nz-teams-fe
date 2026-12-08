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
import { lineupWindowName, lineupWindowTimes } from "@/lib/windows";
import { useNow } from "@/lib/use-now";

import { CloseLineupWindowDialog } from "./close-window-dialog";
import {
  ExtendCutOffDialog,
  ReopenLineupWindowDialog,
} from "./cut-off-dialogs";
import { DeleteLineupWindowDialog } from "./delete-window-dialog";
import { DescriptionDialog } from "./description-dialog";
import { ManageTeamsDialog } from "./manage-teams-dialog";
import { SubmissionsTable } from "./submissions-table";

export function LineupWindowDetail({
  tournamentId,
  lineupWindowId,
}: {
  tournamentId: string;
  lineupWindowId: string;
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
          title="This Lineup Window could not be loaded"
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

  // A 404 (or a window that is not in this tournament) lands here.
  const lineupWindows = dashboard.data?.windows ?? [];
  const index = lineupWindows.findIndex(({ id }) => id === lineupWindowId);
  if (index === -1) {
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="Lineup Window not found"
          description="It may belong to another tournament, or the link may be wrong."
        />
      </div>
    );
  }

  const lineupWindow = lineupWindows[index];
  const name = lineupWindowName(index);
  const closesAt = lineupWindow.closes_at
    ? Date.parse(lineupWindow.closes_at)
    : null;
  const countdown =
    lineupWindow.status === "open" && closesAt && now !== null && closesAt > now
      ? ` ${formatDuration(closesAt - now)} to cut-off.`
      : "";
  // A window that has not opened can be deleted; once open it can only be closed.
  const upcoming = now !== null && Date.parse(lineupWindow.opens_at) > now;

  return (
    <div className="space-y-6">
      {backLink}
      <PageHeader
        title={name}
        badge={<StatusBadge status={lineupWindow.status} />}
        description={
          <>
            {lineupWindow.description ? (
              <span className="text-foreground block">
                {lineupWindow.description}
              </span>
            ) : null}
            {`${lineupWindowTimes(lineupWindow, now)}${countdown}`}
          </>
        }
        actions={
          lineupWindow.status === "open" ? (
            <>
              <RefreshTimer
                updatedAt={dashboard.dataUpdatedAt}
                onRefresh={() => dashboard.refetch()}
              />
              <ExtendCutOffDialog
                tournamentId={tournamentId}
                lineupWindowId={lineupWindow.id}
                name={name}
                cutOff={lineupWindow.closes_at}
              />
              <ManageTeamsDialog
                tournamentId={tournamentId}
                lineupWindow={lineupWindow}
                name={name}
              />
              <DescriptionDialog
                tournamentId={tournamentId}
                lineupWindowId={lineupWindow.id}
                name={name}
                description={lineupWindow.description}
              />
              {upcoming ? (
                <DeleteLineupWindowDialog
                  tournamentId={tournamentId}
                  lineupWindowId={lineupWindow.id}
                  name={name}
                />
              ) : (
                <CloseLineupWindowDialog
                  tournamentId={tournamentId}
                  lineupWindow={lineupWindow}
                  name={name}
                />
              )}
            </>
          ) : (
            <ReopenLineupWindowDialog
              tournamentId={tournamentId}
              lineupWindow={lineupWindow}
              name={name}
            />
          )
        }
      />
      <SubmissionsTable lineupWindow={lineupWindow} />
    </div>
  );
}
