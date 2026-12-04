import type { Metadata } from "next";
import { Suspense } from "react";

import { SkeletonText } from "@/components/loading-skeleton";

import { SlotDetail } from "./slot-detail";

export const metadata: Metadata = { title: "Round slot" };

export default function SlotPage({
  params,
}: PageProps<"/tournaments/[tournamentId]/slots/[slotId]">) {
  return (
    <Suspense fallback={<SkeletonText lines={6} />}>
      {params.then(({ tournamentId, slotId }) => (
        <SlotDetail tournamentId={tournamentId} slotId={slotId} />
      ))}
    </Suspense>
  );
}
