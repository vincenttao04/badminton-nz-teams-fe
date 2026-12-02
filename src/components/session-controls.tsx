"use client";

import { SignOutIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useSession, useSignOut } from "@/lib/api/session";

// For the NavBar: Shows the signed-in user's name and a sign-out button.
// The name is hidden on phone UI.
export function SessionControls() {
  const { data: session } = useSession();
  const signOut = useSignOut(
    session?.kind === "team" ? "/team/login" : "/login",
  );
  if (!session) return null;

  return (
    <>
      <span className="text-muted-foreground hidden max-w-48 truncate text-sm sm:block">
        {session.name}
      </span>
      <Button
        variant="ghost"
        onClick={() => signOut.mutate()}
        disabled={signOut.isPending}
      >
        <SignOutIcon aria-hidden data-icon="inline-start" />
        {signOut.isError ? "Retry sign out" : "Sign out"}
      </Button>
    </>
  );
}
