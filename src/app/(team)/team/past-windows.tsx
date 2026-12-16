"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import type { components } from "@/lib/api/schema";
import { formatDateTime } from "@/lib/dates";
import { lineupStatus } from "@/lib/windows";

type TeamLineupWindow = components["schemas"]["TeamLineupWindowResponse"];

// Lineup Windows the team can no longer submit to, latest first, each with
// the team's last submission: closed ones, and open ones it is no longer
// admitted to. One with a lineup opens it read only.
export function PastLineupWindows({
  lineupWindows,
}: {
  lineupWindows: TeamLineupWindow[];
}) {
  return (
    <section aria-labelledby="past-windows" className="space-y-3">
      <Typography variant="h2" id="past-windows">
        Past Lineup Windows
      </Typography>
      <ul className="space-y-2">
        {lineupWindows.map((lineupWindow) => (
          <li key={lineupWindow.id}>
            {lineupWindow.lineup ? (
              <Link
                href={`/team/windows/${lineupWindow.id}`}
                className="bg-card hover:bg-muted flex items-center justify-between gap-3 border p-4"
              >
                <Summary lineupWindow={lineupWindow} />
                <CaretRightIcon
                  aria-hidden
                  className="text-muted-foreground size-4 shrink-0"
                />
              </Link>
            ) : (
              <div className="bg-card border p-4">
                <Summary lineupWindow={lineupWindow} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Summary({ lineupWindow }: { lineupWindow: TeamLineupWindow }) {
  return (
    <span className="space-y-1">
      <Typography variant="h4" as="span" className="block">
        Lineup Window {lineupWindow.number}
      </Typography>
      {lineupWindow.description ? (
        <Typography variant="body-sm" as="span" className="block">
          {lineupWindow.description}
        </Typography>
      ) : null}
      <Typography variant="caption" className="block">
        {lineupWindow.status === "open"
          ? "Your team is no longer admitted to this Lineup Window."
          : `Cut-off ${formatDateTime(lineupWindow.closes_at)}`}
      </Typography>
      <span className="block pt-1">
        <StatusBadge
          status={
            lineupWindow.lineup
              ? lineupStatus(lineupWindow.lineup.status)
              : "outstanding"
          }
        />
      </span>
    </span>
  );
}
