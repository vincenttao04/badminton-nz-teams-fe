import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { LineupView } from "./lineup-view";

export const metadata: Metadata = { title: "Tie Lineup" };

export default function TeamLineupPage({
  params,
}: PageProps<"/team/windows/[lineupWindowId]">) {
  return (
    <Suspense fallback={<SkeletonText lines={8} />}>
      {params.then(({ lineupWindowId }) => (
        <LineupView lineupWindowId={lineupWindowId} />
      ))}
    </Suspense>
  );
}
