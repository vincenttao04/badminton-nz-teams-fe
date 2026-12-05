import type { Metadata } from "next";

import { TeamHome } from "./team-home";

export const metadata: Metadata = { title: "Round slots" };

export default function TeamPage() {
  return <TeamHome />;
}
