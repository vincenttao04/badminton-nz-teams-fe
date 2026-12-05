"use client";

import { ListIcon } from "@phosphor-icons/react";

import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { components } from "@/lib/api/schema";
import type { Event } from "@/lib/events";
import { pickedInEvent, type Picks } from "@/lib/lineup";

type ApprovedEntry = components["schemas"]["ApprovedEntryResponse"];

// One event's Approved Team List, highest first, to check the order against while picking.
// Rank numbers are not shown; units already in the lineup are marked.
export function TeamListDialog({
  event,
  label,
  approved,
  picks,
}: {
  event: Event;
  label: string;
  approved: ApprovedEntry[];
  picks: Picks;
}) {
  const units = approved
    .filter((entry) => entry.event === event)
    .sort((a, b) => a.position - b.position);
  const picked = pickedInEvent(picks, event);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-link min-h-11" />
        }
      >
        <ListIcon aria-hidden data-icon="inline-start" />
        Team list
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <Typography variant="label" className="text-muted-foreground">
            Approved Team List
          </Typography>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            Highest first. A higher player must play the higher position.
          </DialogDescription>
        </DialogHeader>
        <ol className="divide-y border-y">
          {units.map((unit) => {
            const players = unit.partner
              ? [unit.player, unit.partner]
              : [unit.player];
            return (
              <li
                key={players.map((p) => p.id).join(":")}
                className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm"
              >
                <span>
                  {players.map((player) => (
                    <span key={player.id} className="block">
                      {player.full_name}
                    </span>
                  ))}
                </span>
                {players.every((player) => picked.has(player.id)) ? (
                  <Typography variant="caption">Picked</Typography>
                ) : null}
              </li>
            );
          })}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
