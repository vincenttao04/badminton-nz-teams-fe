import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";

import { TournamentList } from "./tournament-list";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Tournaments" />
      <TournamentList />
    </div>
  );
}