"use client";

import { useState } from "react";

import { ActionBar } from "@/components/action-bar";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useTeamLineupWindows } from "@/lib/api/team";
import { teamCanSubmit } from "@/lib/windows";

import { PastLineupWindows } from "./past-windows";
import { TeamListsToggle, WithTeamLists } from "./team-lists/team-lists-column";
import { TeamListsDrawer } from "./team-lists/team-lists-drawer";
import { LineupWindowCard } from "./window-card";

// The team's home: the Lineup Windows it can submit to now, or a note that
// none is open, then its past Lineup Windows.
export function TeamHome() {
  const query = useTeamLineupWindows();
  // The team open in Team lists, kept while the team stays on this page.
  const [listTeamId, setListTeamId] = useState<string | null>(null);
  const [listsOpen, setListsOpen] = useState(false);

  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;
  if (!query.data) return <SkeletonText lines={6} />;

  const { tournament_name, windows } = query.data;
  const open = windows.filter(teamCanSubmit);
  // Latest first, as history.
  const past = windows.filter((item) => !teamCanSubmit(item)).reverse();
  return (
    <WithTeamLists
      open={listsOpen}
      onOpenChange={setListsOpen}
      teamId={listTeamId}
      onTeamChange={setListTeamId}
    >
      <div className="space-y-6">
        <PageHeader
          title="Lineup Windows"
          description={tournament_name}
          actions={
            <TeamListsToggle open={listsOpen} onOpenChange={setListsOpen} />
          }
        />
        {open.length > 0 ? (
          open.map((lineupWindow) => (
            <LineupWindowCard
              key={lineupWindow.id}
              lineupWindow={lineupWindow}
            />
          ))
        ) : (
          <EmptyState
            title="No Lineup Window is open"
            description="When an official opens a Lineup Window for your team, it appears here and you can build your Tie Lineup."
            action={
              <Button variant="outline" onClick={() => query.refetch()}>
                Check again
              </Button>
            }
          />
        )}
        {past.length > 0 ? <PastLineupWindows lineupWindows={past} /> : null}
        {/* On a phone or tablet, Team lists opens from the bottom bar, as
            in the lineup builder. */}
        <ActionBar className="lg:hidden">
          <TeamListsDrawer
            teamId={listTeamId}
            onTeamChange={setListTeamId}
            className="h-11 w-full"
          />
        </ActionBar>
      </div>
    </WithTeamLists>
  );
}
