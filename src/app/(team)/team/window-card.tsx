"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { formatDateTime, formatDuration, formatTime } from "@/lib/dates";
import { lineupStatus } from "@/lib/windows";
import { useNow } from "@/lib/use-now";

type TeamLineupWindow = components["schemas"]["TeamLineupWindowResponse"];

// A Lineup Window the team can submit to now: what it is for, its cut-off and time
// left, where the team's Tie Lineup stands, and the button to build or update
// it.
export function LineupWindowCard({
  lineupWindow,
}: {
  lineupWindow: TeamLineupWindow;
}) {
  const now = useNow();
  const closesAt = lineupWindow.closes_at
    ? Date.parse(lineupWindow.closes_at)
    : null;
  const headingId = `window-${lineupWindow.id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="bg-card space-y-4 border p-4 md:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <Typography variant="h2" id={headingId}>
            Lineup Window {lineupWindow.number}
          </Typography>
          {lineupWindow.description ? (
            <Typography variant="body-sm">
              {lineupWindow.description}
            </Typography>
          ) : null}
        </div>
        <StatusBadge status="open" />
      </div>

      <dl className="divide-y border-y">
        <Row
          label="Cut-off"
          hint={
            closesAt && now !== null && closesAt > now
              ? `in ${formatDuration(closesAt - now)}`
              : undefined
          }
        >
          {closesAt ? formatDateTime(closesAt) : "Not set yet"}
        </Row>
        <Row
          label="Your Tie Lineup"
          hint={
            lineupWindow.lineup
              ? `Version ${lineupWindow.lineup.version}, ${formatTime(lineupWindow.lineup.submitted_at)}`
              : undefined
          }
        >
          <StatusBadge
            status={
              lineupWindow.lineup
                ? lineupStatus(lineupWindow.lineup.status)
                : "outstanding"
            }
          />
        </Row>
      </dl>

      <Link
        href={`/team/windows/${lineupWindow.id}/lineup`}
        className={buttonVariants({ size: "lg", className: "h-11 w-full" })}
      >
        {lineupWindow.lineup ? "Update lineup" : "Build lineup"}
      </Link>
    </article>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="flex flex-col items-end gap-1 text-right text-sm font-medium">
        {children}
        {hint ? <Typography variant="caption">{hint}</Typography> : null}
      </dd>
    </div>
  );
}
