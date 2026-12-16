"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { formatDateTime } from "@/lib/dates";
import { lineupStatus } from "@/lib/windows";

type LineupVersion = components["schemas"]["LineupVersion"];

// Every version the team submitted in this Lineup Window, newest first. Each
// other version opens on its own page; the one on screen is marked Viewing.
export function VersionHistory({
  versions,
  viewingId,
}: {
  versions: LineupVersion[];
  viewingId: string;
}) {
  return (
    <section aria-labelledby="versions" className="space-y-3">
      <Typography variant="h2" id="versions">
        Version history
      </Typography>
      <ul className="bg-card divide-y border">
        {versions.map((version) => (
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
              {version.id === viewingId ? (
                <Typography variant="caption">Viewing</Typography>
              ) : (
                <Link
                  href={`/lineups/${version.id}`}
                  aria-label={`View version ${version.version}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
