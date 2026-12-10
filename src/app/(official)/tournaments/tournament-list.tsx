"use client";

import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Typography } from "@/components/typography";
import { Skeleton } from "@/components/ui/skeleton";
import { useTournaments } from "@/lib/api/tournaments";
import { formatDateRange } from "@/lib/dates";
import { matchesPerTie } from "@/lib/events";

const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

// Every tournament as a card linking to its dashboard, ordered by start date (latest first).
export function TournamentList() {
  const { data: tournaments, isError, refetch } = useTournaments();

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!tournaments) {
    return (
      <div className={grid}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }
  if (tournaments.length === 0) {
    return (
      <EmptyState
        title="No tournaments yet"
        description="Create a tournament to start opening Lineup Windows."
      />
    );
  }

  const latestFirst = [...tournaments].sort(
    (a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at),
  );
  return (
    <ul className={grid}>
      {latestFirst.map((tournament) => (
        <li key={tournament.id}>
          <Link
            href={`/tournaments/${tournament.id}`}
            className="bg-card hover:border-primary flex h-full flex-col gap-2 border p-4 transition-colors md:p-6"
          >
            <Typography variant="h3" as="h2">
              {tournament.name}
            </Typography>
            <Typography variant="body-sm">
              {formatDateRange(tournament.starts_at, tournament.ends_at)}
            </Typography>
            <Typography variant="caption">
              Tie Format: {matchesPerTie(tournament)} matches
            </Typography>
          </Link>
        </li>
      ))}
    </ul>
  );
}
