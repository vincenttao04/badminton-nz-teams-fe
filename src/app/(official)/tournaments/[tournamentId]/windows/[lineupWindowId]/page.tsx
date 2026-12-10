import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { LineupWindowDetail } from "./window-detail";

export const metadata: Metadata = { title: "Lineup Window" };

export default function LineupWindowPage({
  params,
}: PageProps<"/tournaments/[tournamentId]/windows/[lineupWindowId]">) {
  return (
    <Suspense fallback={<SkeletonText lines={6} />}>
      {params.then(({ tournamentId, lineupWindowId }) => (
        <LineupWindowDetail
          tournamentId={tournamentId}
          lineupWindowId={lineupWindowId}
        />
      ))}
    </Suspense>
  );
}
