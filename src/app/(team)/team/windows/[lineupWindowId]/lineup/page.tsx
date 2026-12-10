import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { LineupBuilder } from "./lineup-builder";

export const metadata: Metadata = { title: "Tie Lineup" };

export default function LineupBuilderPage({
  params,
}: PageProps<"/team/windows/[lineupWindowId]/lineup">) {
  return (
    <Suspense fallback={<SkeletonText lines={8} />}>
      {params.then(({ lineupWindowId }) => (
        <LineupBuilder lineupWindowId={lineupWindowId} />
      ))}
    </Suspense>
  );
}
