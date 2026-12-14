"use client";

import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { CheckResult } from "@/components/check-result";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LineupLayout } from "@/components/lineup-layout";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import { useTeamLineup, useTeamLineupWindows } from "@/lib/api/team";
import { formatDateTime } from "@/lib/dates";
import { lineupStatus, teamCanSubmit } from "@/lib/windows";

const backLink = <BackLink href="/team">Lineup Windows</BackLink>;

// The team's last submitted lineup in a Lineup Window, read only, with its
// check. Earlier versions are not shown to teams.
export function LineupView({ lineupWindowId }: { lineupWindowId: string }) {
  const lineupWindows = useTeamLineupWindows();
  const lineupWindow = lineupWindows.data?.windows.find(
    ({ id }) => id === lineupWindowId,
  );
  const lineup = useTeamLineup(
    lineupWindow?.lineup ? lineupWindowId : undefined,
  );

  const error = lineupWindows.error ?? lineup.error;
  if (error) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState
          onRetry={() => {
            lineupWindows.refetch();
            // The lineup query waits until the window has a lineup.
            if (lineupWindow?.lineup) lineup.refetch();
          }}
        />
      </div>
    );
  }
  if (!lineupWindows.data) return <SkeletonText lines={8} />;
  if (!lineupWindow?.lineup) {
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="No lineup to show"
          description="Your team has not submitted a lineup in this Lineup Window, or the link may be wrong."
        />
      </div>
    );
  }
  if (!lineup.data) return <SkeletonText lines={8} />;

  const { version, submitted_at, status, entries, result } = lineup.data;
  return (
    <div className="space-y-6">
      {backLink}
      <PageHeader
        title="Tie Lineup"
        badge={<StatusBadge status={lineupStatus(status)} />}
        description={
          <>
            {lineupWindow.description ? (
              <span className="text-foreground block">
                {lineupWindow.description}
              </span>
            ) : null}
            {`Lineup Window ${lineupWindow.number}. Version ${version}, submitted ${formatDateTime(submitted_at)}.`}
          </>
        }
      />

      {teamCanSubmit(lineupWindow) ? (
        <Link
          href={`/team/windows/${lineupWindowId}/lineup`}
          className={buttonVariants({ size: "lg", className: "h-11 w-full" })}
        >
          Update lineup
        </Link>
      ) : null}

      <section aria-labelledby="check" className="space-y-3">
        <Typography variant="h2" id="check">
          Check
        </Typography>
        <CheckResult result={result} />
      </section>

      <section aria-labelledby="lineup" className="space-y-3">
        <Typography variant="h2" id="lineup">
          Lineup
        </Typography>
        <div className="bg-card border">
          <LineupLayout entries={entries} result={result} />
        </div>
      </section>
    </div>
  );
}
