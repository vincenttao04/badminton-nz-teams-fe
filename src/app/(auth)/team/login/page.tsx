import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";

import { TournamentPicker } from "./tournament-picker";

export const metadata: Metadata = { title: "Team sign in" };

export default function TeamLoginPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Team sign in" description="Choose your tournament." />
      <TournamentPicker />
      <p className="text-muted-foreground text-center text-sm">
        Signing in as an official?{" "}
        <Link href="/login" className="text-foreground underline">
          Official sign in
        </Link>
      </p>
    </div>
  );
}
