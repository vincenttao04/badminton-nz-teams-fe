// import Image from "next/image";

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { useSession } from "@/lib/api/session";

// / has no content of its own: it sends each visitor to their home.
export default function Home() {
  const router = useRouter();
  const { data: session, isError, refetch } = useSession();

  useEffect(() => {
    if (session === undefined) return;
    if (session === null) router.replace("/login");
    else router.replace(session.kind === "team" ? "/team" : "/tournaments");
  }, [session, router]);

  return (
    <main className="mx-auto w-full max-w-[480px] flex-1 px-4 py-10">
      {isError ? <ErrorState onRetry={() => refetch()} /> : <SkeletonText />}
    </main>
  );
}
