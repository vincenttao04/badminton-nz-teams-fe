"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { useActiveTournaments } from "@/lib/api/tournaments";

// First step of team sign in.
// Skip this step if there is only one tournament running.
export function TournamentPicker() {
  const router = useRouter();
  const { data: tournaments, isError, refetch } = useActiveTournaments();
  const only = tournaments?.length === 1 ? tournaments[0] : undefined;

  useEffect(() => {
    if (only) router.replace(`/team/login/${only.id}`);
  }, [only, router]);

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!tournaments || only) return <SkeletonText />;
  if (tournaments.length === 0) {
    return (
      <EmptyState
        title="No tournaments are running"
        description="Team sign in opens when your tournament starts."
      />
    );
  }

  return (
    <ul className="space-y-2">
      {tournaments.map((tournament) => (
        <li key={tournament.id}>
          <Link
            href={`/team/login/${tournament.id}`}
            className="bg-card hover:bg-muted flex min-h-11 items-center justify-between gap-3 border px-4 py-3 text-sm font-medium"
          >
            {tournament.name}
            <CaretRightIcon
              aria-hidden
              className="text-muted-foreground size-4"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
