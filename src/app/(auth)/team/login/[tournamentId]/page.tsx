import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { TeamLoginForm } from "./team-login-form";

export const metadata: Metadata = { title: "Team sign in" };

export default function TeamLoginTournamentPage({
  params,
}: PageProps<"/team/login/[tournamentId]">) {
  return (
    <Suspense fallback={<SkeletonText />}>
      {params.then(({ tournamentId }) => (
        <TeamLoginForm tournamentId={tournamentId} />
      ))}
    </Suspense>
  );
}
