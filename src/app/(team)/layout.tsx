import type { ReactNode } from "react";

import { NavBar } from "@/components/nav-bar";
import { RequireSession } from "@/components/require-session";

import { TeamMain } from "./team-main";

// Teams act on a phone, one action at a time, in a narrow centred column (see
// TeamMain).
export default function TeamLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <NavBar />
      <TeamMain>
        <RequireSession kind="team" signInPath="/team/login">
          {children}
        </RequireSession>
      </TeamMain>
    </>
  );
}
