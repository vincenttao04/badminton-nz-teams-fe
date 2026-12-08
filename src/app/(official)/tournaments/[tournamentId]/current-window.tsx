"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { formatDuration, formatTime } from "@/lib/dates";
import {
  countSubmissions,
  lineupWindowTimes,
  splitTeams,
  submissionStatus,
} from "@/lib/windows";
import { useNow } from "@/lib/use-now";

type LineupWindow = components["schemas"]["DashboardLineupWindow"] & {
  name: string;
};

// The current Lineup Window in detail: its description and times, how many
// admitted teams have submitted, the time left to the cut-off while it is open,
// and the latest submission of each team in the window.
export function CurrentLineupWindow({
  tournamentId,
  lineupWindow,
}: {
  tournamentId: string;
  lineupWindow: LineupWindow;
}) {
  const now = useNow();
  const counts = countSubmissions(lineupWindow.submissions);
  const { inWindow } = splitTeams(lineupWindow.submissions);
  const closesAt = lineupWindow.closes_at
    ? Date.parse(lineupWindow.closes_at)
    : null;
  const timeLeft =
    lineupWindow.status === "open" && closesAt && now !== null && closesAt > now
      ? closesAt - now
      : null;
  const headingId = `window-${lineupWindow.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="bg-card space-y-4 border p-4 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="h2" id={headingId}>
              {lineupWindow.name}
            </Typography>
            <StatusBadge status={lineupWindow.status} />
          </div>
          {lineupWindow.description ? (
            <Typography variant="body-sm">
              {lineupWindow.description}
            </Typography>
          ) : null}
          <Typography variant="body-sm" className="text-muted-foreground">
            {lineupWindowTimes(lineupWindow, now)}
          </Typography>
        </div>
        <Link
          href={`/tournaments/${tournamentId}/windows/${lineupWindow.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          View slot
        </Link>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <Typography variant="body-sm">
          <strong className="tabular-nums">{counts.submitted}</strong> of{" "}
          {counts.total} submitted
        </Typography>
        <Typography variant="body-sm">
          <strong className="tabular-nums">
            {counts.total - counts.submitted}
          </strong>{" "}
          not submitted
        </Typography>
        {timeLeft !== null ? (
          <Typography variant="body-sm">
            <strong className="tabular-nums">{formatDuration(timeLeft)}</strong>{" "}
            to cut-off
          </Typography>
        ) : null}
      </div>

      {inWindow.length > 0 ? (
        <ul className="divide-y border-t">
          {inWindow.map((submission) => (
            <li
              key={submission.team_id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2"
            >
              <Typography variant="body-sm" as="span">
                {submission.team_name}
              </Typography>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {submission.admitted ? null : (
                  <StatusBadge status="not_admitted" />
                )}
                <StatusBadge status={submissionStatus(submission)} />
                {submission.submitted_at ? (
                  <Typography variant="caption">
                    {formatTime(submission.submitted_at)}
                  </Typography>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Typography variant="body-sm" className="text-muted-foreground">
          This tournament has no teams yet.
        </Typography>
      )}
    </section>
  );
}
