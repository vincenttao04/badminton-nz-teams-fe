"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

import { ApprovedTeamList } from "./approved-team-list";
import { TeamChooser } from "./team-chooser";

// Team lists: choose any team in the tournament, then read its Approved Team
// List. The page holding it keeps the chosen team, so it is still open after
// the panel closes and reopens, and starts afresh on the next visit.
export function TeamListsPanel({
  teamId,
  onTeamChange,
  heading,
  action,
}: {
  teamId: string | null;
  onTeamChange: (teamId: string | null) => void;
  // The title element: a dialog title in a drawer, a heading in a column.
  heading: (text: string) => ReactNode;
  // Shown at the end of the title bar, such as a close button.
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-14 items-center gap-1 border-b px-4 py-2">
        {teamId ? (
          <Button
            variant="ghost"
            size="icon-lg"
            className="-ml-2"
            aria-label="All teams"
            onClick={() => onTeamChange(null)}
          >
            <ArrowLeftIcon />
          </Button>
        ) : null}
        <div className="flex-1 text-lg leading-[1.35] font-semibold">
          {heading(teamId ? "Approved Team List" : "Team lists")}
        </div>
        {action}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {teamId ? (
          <ApprovedTeamList teamId={teamId} onTeamChange={onTeamChange} />
        ) : (
          <TeamChooser onSelect={onTeamChange} />
        )}
      </div>
    </div>
  );
}
