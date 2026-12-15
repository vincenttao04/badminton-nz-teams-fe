"use client";

import { UsersThreeIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { TeamListsPanel } from "./team-lists-panel";

// The Team lists button and the bottom drawer it opens, on a phone or tablet.
// On a computer, TeamListsToggle opens Team lists as a column instead.
export function TeamListsDrawer({
  teamId,
  onTeamChange,
  className,
}: {
  teamId: string | null;
  onTeamChange: (teamId: string | null) => void;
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
        <TeamListsPanel
          teamId={teamId}
          onTeamChange={onTeamChange}
          heading={(text) => <SheetTitle>{text}</SheetTitle>}
          action={
            <SheetClose
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="-mr-2"
                  aria-label="Close"
                />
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
