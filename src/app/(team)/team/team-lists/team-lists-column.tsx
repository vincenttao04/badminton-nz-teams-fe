"use client";

import { UsersThreeIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useWideMain } from "../../team-main";
import { TeamListsPanel } from "./team-lists-panel";

// On a computer, the Team lists button at the top of the page opens Team lists
// as a second column beside the page, so both can be read at once. Phones
// use the drawer instead.
export function TeamListsToggle({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Button
      variant="outline"
      size="lg"
      className="hidden lg:inline-flex"
      aria-expanded={open}
      aria-controls="team-lists-column"
      onClick={() => onOpenChange(!open)}
    >
      <UsersThreeIcon aria-hidden data-icon="inline-start" />
      Team lists
    </Button>
  );
}

// The page's columns: the page itself, and Team lists beside it while open.
// The page keeps its usual width; the layout widens to fit the second column.
export function WithTeamLists({
  open,
  onOpenChange,
  teamId,
  onTeamChange,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string | null;
  onTeamChange: (teamId: string | null) => void;
  // Lines the column up with the page heading, e.g. below a back link.
  className?: string;
  children: React.ReactNode;
}) {
  useWideMain(open);
  // The same wrapper whether open or not, so opening Team lists never
  // remounts the page (a lineup's picks are kept).
  return (
    <div
      className={cn(
        open &&
          "lg:grid lg:grid-cols-[minmax(0,448px)_24rem] lg:items-start lg:gap-8",
      )}
    >
      {children}
      {open ? (
        <aside
          id="team-lists-column"
          aria-label="Team lists"
          className={cn(
            "bg-card sticky top-[4.75rem] hidden h-[calc(100dvh-6.25rem)] flex-col border lg:flex",
            className,
          )}
        >
          <TeamListsPanel
            teamId={teamId}
            onTeamChange={onTeamChange}
            heading={(text) => <h2>{text}</h2>}
            action={
              <Button
                variant="ghost"
                size="icon-lg"
                className="-mr-2"
                aria-label="Close Team lists"
                onClick={() => onOpenChange(false)}
              >
                <XIcon />
              </Button>
            }
          />
        </aside>
      ) : null}
    </div>
  );
}
