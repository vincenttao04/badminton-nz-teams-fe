import type { ReactNode } from "react";

import { NavBar } from "@/components/nav-bar";
import { RequireSession } from "@/components/require-session";
import { SessionControls } from "@/components/session-controls";

// Officials work on a computer with data-dense tables: wide container.
export default function OfficialLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <NavBar>
        <SessionControls signInPath="/login" />
      </NavBar>
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-6 md:py-8">
        <RequireSession kind="user" signInPath="/login">
          {children}
        </RequireSession>
      </main>
    </>
  );
}
