"use client";

import { ArrowLeftIcon, UsersThreeIcon, XIcon } from "@phosphor-icons/react";
import { useState, type ElementType, type ReactNode } from "react";

import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { useWideMain } from "../../team-main";
import { ApprovedTeamList } from "./approved-team-list";
import { TeamChooser } from "./team-chooser";

// Team lists: choose any team in the tournament, then read its Approved Team
// List. On a computer it opens as a column beside the page; on a phone or
// tablet, as a bottom drawer.

type TeamLists = ReturnType<typeof useTeamLists>;

// Whether the column is open, and the team open in it. Held by the page, so
// the chosen team is still open after Team lists closes and reopens, and
// starts afresh on the next visit.
export function useTeamLists() {
  const [open, setOpen] = useState(false);
  const [teamId, setTeamId] = useState<string | null>(null);
  return { open, setOpen, teamId, setTeamId };
}

// The Team lists button at the top of the page, on a computer.
export function TeamListsToggle({ lists }: { lists: TeamLists }) {
  return (
    <Button
      variant="outline"
      size="lg"
      className="hidden lg:inline-flex"
      aria-expanded={lists.open}
      aria-controls="team-lists-column"
      onClick={() => lists.setOpen(!lists.open)}
    >
      <UsersThreeIcon aria-hidden data-icon="inline-start" />
      Team lists
    </Button>
  );
}

// The page's columns, on a computer: the page itself, and Team lists beside it
// while open. The page keeps its usual width; the layout widens to fit.
export function WithTeamLists({
  lists,
  className,
  children,
}: {
  lists: TeamLists;
  // Lines the column up with the page heading, e.g. below a back link.
  className?: string;
  children: ReactNode;
}) {
  useWideMain(lists.open);
  // The same wrapper whether open or not, so opening Team lists never
  // remounts the page (a lineup's picks are kept).
  return (
    <div
      className={cn(
        lists.open &&
          "lg:grid lg:grid-cols-[minmax(0,448px)_24rem] lg:items-start lg:gap-8",
      )}
    >
      {children}
      {lists.open ? (
        <aside
          id="team-lists-column"
          aria-label="Team lists"
          className={cn(
            "bg-card sticky top-[4.75rem] hidden h-[calc(100dvh-6.25rem)] flex-col border lg:flex",
            className,
          )}
        >
          <Panel
            lists={lists}
            titleAs="h2"
            action={
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Close Team lists"
                onClick={() => lists.setOpen(false)}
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

// The Team lists button and the bottom drawer it opens, on a phone or tablet.
export function TeamListsDrawer({
  lists,
  className,
}: {
  lists: TeamLists;
  className?: string;
}) {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="outline" size="lg" className={className} />}
      >
        <UsersThreeIcon aria-hidden data-icon="inline-start" />
        Team lists
      </SheetTrigger>
      <SheetContent>
        <Panel
          lists={lists}
          titleAs={SheetTitle}
          action={
            <SheetClose
              render={
                <Button variant="ghost" size="icon-lg" aria-label="Close" />
              }
            >
              <XIcon />
            </SheetClose>
          }
        />
      </SheetContent>
    </Sheet>
  );
}

// The title bar, with a way back to all teams, then the chosen team's list or
// the teams to choose from.
function Panel({
  lists: { teamId, setTeamId },
  titleAs,
  action,
}: {
  lists: TeamLists;
  // The title element: a heading in the column, the dialog title in a drawer.
  titleAs: ElementType;
  // A close button, at the end of the title bar.
  action: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-14 items-center gap-1 border-b px-4 py-2">
        {teamId ? (
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="All teams"
            onClick={() => setTeamId(null)}
          >
            <ArrowLeftIcon />
          </Button>
        ) : null}
        <Typography variant="h3" as={titleAs} className="flex-1">
          {teamId ? "Approved Team List" : "Team lists"}
        </Typography>
        {action}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {teamId ? (
          <ApprovedTeamList teamId={teamId} />
        ) : (
          <TeamChooser onSelect={setTeamId} />
        )}
      </div>
    </div>
  );
}
