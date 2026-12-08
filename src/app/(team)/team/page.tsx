import type { Metadata } from "next";

import { TeamHome } from "./team-home";

export const metadata: Metadata = { title: "Lineup Windows" };

export default function TeamPage() {
  return <TeamHome />;
}
