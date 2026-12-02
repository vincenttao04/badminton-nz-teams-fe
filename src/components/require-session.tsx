"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { useSession, type Session } from "@/lib/api/session";

// Restricts access by session type.
// Signed-out users go to sign-in, while the wrong session type is redirected to its home page.
// The backend still authorises every API request.
export function RequireSession({
  kind,
  signInPath,
  children,
}: {
  kind: Session["kind"];
  signInPath: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { data: session, isError, refetch } = useSession();

  useEffect(() => {
    if (session === null) router.replace(signInPath);
    else if (session && session.kind !== kind) router.replace("/");
  }, [session, kind, signInPath, router]);

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (session?.kind !== kind) return <SkeletonText />;
  return children;
}
