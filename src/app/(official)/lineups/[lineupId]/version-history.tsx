"use client";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { formatDateTime } from "@/lib/dates";
import { lineupStatus } from "@/lib/windows";

type LineupVersion = components["schemas"]["LineupVersion"];

// Every version the team submitted in this Lineup Window, newest first. Each
// can be shown in the lineup area; the one on screen is marked Viewing.
export function VersionHistory({
  versions,
  viewingId,
  onView,
}: {
  versions: LineupVersion[];
  viewingId: string;
  onView: (lineupId: string) => void;
}) {
  return (
    <section aria-labelledby="versions" className="space-y-3">
      <Typography variant="h2" id="versions">
        Version history
      </Typography>
      <ul className="bg-card divide-y border">
        {versions.map((version) => {
          const viewing = version.id === viewingId;
          return (
            <li
              key={version.id}
              className="flex min-h-11 flex-wrap items-center justify-between gap-3 px-4 py-2"
            >
              <span className="space-y-1">
                <Typography variant="h4" as="span" className="block">
                  Version {version.version}
                </Typography>
                <Typography variant="caption" className="block">
                  {formatDateTime(version.submitted_at)}
                </Typography>
              </span>
              <span className="flex items-center gap-3">
                <StatusBadge status={lineupStatus(version.status)} />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={viewing}
                  aria-label={
                    viewing
                      ? `Viewing version ${version.version}`
                      : `View version ${version.version}`
                  }
                  onClick={() => onView(version.id)}
                >
                  {viewing ? "Viewing" : "View"}
                </Button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
