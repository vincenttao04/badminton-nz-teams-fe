import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardSkeleton, TournamentDashboard } from "./tournament-dashboard";

export const metadata: Metadata = { title: "Tournament" };

export default function TournamentPage({
  params,
}: PageProps<"/tournaments/[tournamentId]">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      {params.then(({ tournamentId }) => (
        <TournamentDashboard tournamentId={tournamentId} />
      ))}
    </Suspense>
  );
}
