"use client";

import { useState } from "react";

import { BackLink } from "@/components/back-link";
import { CheckResult } from "@/components/check-result";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LineupLayout } from "@/components/lineup-layout";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { RefreshTimer } from "@/components/refresh-timer";
import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { isNotFound } from "@/lib/api/errors";
import { useLineup, useLineupVersions } from "@/lib/api/lineups";
import { useDashboard } from "@/lib/api/tournaments";
import { useLineupWindow } from "@/lib/api/windows";
import { formatDateTime } from "@/lib/dates";
import { lineupStatus, lineupWindowName } from "@/lib/windows";

import { VersionHistory } from "./version-history";

// One team's submitted lineup, read only, with the rules engine's check result
// and every version the team submitted in the Lineup Window.
export function LineupReview({ lineupId }: { lineupId: string }) {
  const lineup = useLineup(lineupId);
  const lineupWindow = useLineupWindow(lineup.data?.lineup_window_id);
  // Gets the window's name and checks for newer submissions. Loaded separately
  // so the page can render without waiting for it.
  const dashboard = useDashboard(lineupWindow.data?.tournament_id);
  const index =
    dashboard.data?.windows.findIndex(
      ({ id }) => id === lineupWindow.data?.id,
    ) ?? -1;
  const current = dashboard.data?.windows[index];
  const versions = useLineupVersions(lineupId, current?.status === "open");
  // The lineup shown: this page's submission by default, or a version selected
  // by the official from the version history.
  const [viewingId, setViewingId] = useState(lineupId);
  const viewed = useLineup(viewingId);

  const error = lineup.error ?? lineupWindow.error;
  if (error) {
    return isNotFound(error) ? (
      <EmptyState
        title="Lineup not found"
        description="The link may be wrong, or the lineup may have been removed."
        action={<BackLink href="/tournaments">Tournaments</BackLink>}
      />
    ) : (
      <ErrorState
        onRetry={() => {
          lineup.refetch();
          lineupWindow.refetch();
        }}
      />
    );
  }
  if (!lineup.data || !lineupWindow.data) return <SkeletonText lines={8} />;

  const { team_id, team_name, version, submitted_at, copied_at } = lineup.data;
  const name = current ? lineupWindowName(index) : "Lineup Window";
  // The team's latest submission, refreshed with the dashboard, shows when a
  // newer version replaces this one.
  const latest = current?.submissions.find((s) => s.team_id === team_id);
  const status =
    latest?.lineup_id && latest.lineup_id !== lineupId
      ? "superseded"
      : lineup.data.status;
  const description = [
    `Tie Lineup for ${name}.`,
    `Version ${version}, submitted ${formatDateTime(submitted_at)}.`,
    copied_at
      ? `Copied into Tournament Software ${formatDateTime(copied_at)}.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");
  const newestId = versions.data?.[0]?.id;

  return (
    <div className="space-y-6">
      <BackLink
        href={`/tournaments/${lineupWindow.data.tournament_id}/windows/${lineupWindow.data.id}`}
      >
        {name}
      </BackLink>
      <PageHeader
        title={team_name}
        badge={<StatusBadge status={lineupStatus(status)} />}
        description={description}
        actions={
          current?.status === "open" ? (
            <RefreshTimer
              updatedAt={dashboard.dataUpdatedAt}
              onRefresh={() =>
                Promise.all([
                  dashboard.refetch(),
                  lineup.refetch(),
                  versions.refetch(),
                ])
              }
            />
          ) : null
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section aria-labelledby="check" className="space-y-3">
            <Typography variant="h2" id="check">
              Check result
            </Typography>
            <CheckResult result={lineup.data.result} />
            <Typography variant="caption" as="p">
              {status === "superseded"
                ? "A newer version replaces this lineup."
                : "Checked against the team's Approved Team List."}
            </Typography>
          </section>

          {versions.data ? (
            <VersionHistory
              versions={versions.data}
              viewingId={viewingId}
              onView={setViewingId}
            />
          ) : versions.isError ? (
            <ErrorState
              title="Version history could not be loaded"
              onRetry={() => versions.refetch()}
            />
          ) : (
            <SkeletonText lines={3} />
          )}
        </div>

        <section aria-labelledby="lineup" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <Typography variant="h2" id="lineup">
              Lineup
            </Typography>
            <Typography variant="caption">
              In the order entered into Tournament Software
            </Typography>
          </div>
          {viewed.data ? (
            <>
              {newestId && viewed.data.id !== newestId ? (
                <div className="border-warning/30 bg-warning-subtle flex flex-wrap items-center justify-between gap-3 border p-3">
                  <Typography variant="body-sm">
                    <strong>Version {viewed.data.version}</strong>, submitted{" "}
                    {formatDateTime(viewed.data.submitted_at)}. This is not the
                    current lineup.
                  </Typography>
                  {viewingId !== lineupId ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingId(lineupId)}
                    >
                      Back to version {version}
                    </Button>
                  ) : null}
                </div>
              ) : null}
              <div className="bg-card border">
                <LineupLayout
                  entries={viewed.data.entries}
                  result={viewed.data.result}
                />
              </div>
            </>
          ) : viewed.isError ? (
            <ErrorState onRetry={() => viewed.refetch()} />
          ) : (
            <SkeletonText lines={8} />
          )}
        </section>
      </div>
    </div>
  );
}
