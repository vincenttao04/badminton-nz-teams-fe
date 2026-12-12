import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { LineupReview } from "./lineup-review";

export const metadata: Metadata = { title: "Lineup" };

export default function LineupPage({
  params,
}: PageProps<"/lineups/[lineupId]">) {
  return (
    <Suspense fallback={<SkeletonText lines={8} />}>
      {params.then(({ lineupId }) => (
        <LineupReview key={lineupId} lineupId={lineupId} />
      ))}
    </Suspense>
  );
}
