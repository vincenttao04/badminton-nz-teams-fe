"use client";

import { Typography } from "@/components/typography";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { components } from "@/lib/api/schema";
import type { Event } from "@/lib/events";
import {
  eventPlayers,
  isComplete,
  isDoubles,
  pickedInEvent,
  pickKey,
  type Pick,
  type Picks,
  type Player,
} from "@/lib/lineup";

import { TeamListDialog } from "./team-list-dialog";

type ApprovedEntry = components["schemas"]["ApprovedEntryResponse"];

// One event's positions, each picked from the event's Approved Team List.
// A pair is picked one player at a time.
// A player already in the event is not offered again.
export function EventPicks({
  event,
  label,
  positions,
  approved,
  picks,
  onPick,
}: {
  event: Event;
  label: string;
  positions: number[];
  approved: ApprovedEntry[];
  picks: Picks;
  onPick: (
    event: Event,
    position: number,
    field: keyof Pick,
    playerId: string,
  ) => void;
}) {
  const players = eventPlayers(approved, event);
  const done = positions.filter((position) =>
    isComplete(event, picks[pickKey(event, position)]),
  ).length;
  const headingId = `event-${event}`;

  return (
    <section
      aria-labelledby={headingId}
      className="bg-card space-y-3 border p-4 md:p-6"
    >
      <div className="flex items-center gap-3">
        <Typography variant="h3" as="h2" id={headingId}>
          {label}
        </Typography>
        <Typography variant="caption" className="ml-auto tabular-nums">
          {done} of {positions.length}
        </Typography>
        <TeamListDialog
          event={event}
          label={label}
          approved={approved}
          picks={picks}
        />
      </div>

      {positions.map((position) => {
        const pick = picks[pickKey(event, position)] ?? {};
        const elsewhere = pickedInEvent(picks, event, position);
        // For doubels: a pair of pickers do not offer each other's choice.
        const besides = (id?: string) =>
          id ? new Set([...elsewhere, id]) : elsewhere;
        return (
          <div key={position} className="flex items-start gap-3">
            <span className="text-muted-foreground w-4 pt-3 text-sm font-medium tabular-nums">
              {position}
            </span>
            <div className="flex flex-1 flex-col gap-2">
              <PlayerSelect
                label={`${label} position ${position}, player`}
                placeholder="Choose player"
                players={players}
                value={pick.player}
                unavailable={besides(pick.partner)}
                onChange={(id) => onPick(event, position, "player", id)}
              />
              {isDoubles(event) ? (
                <PlayerSelect
                  label={`${label} position ${position}, partner`}
                  placeholder="Choose partner"
                  players={players}
                  value={pick.partner}
                  unavailable={besides(pick.player)}
                  onChange={(id) => onPick(event, position, "partner", id)}
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function PlayerSelect({
  label,
  placeholder,
  players,
  value,
  unavailable,
  onChange,
}: {
  label: string;
  placeholder: string;
  players: Player[];
  value: string | undefined;
  unavailable: ReadonlySet<string>;
  onChange: (playerId: string) => void;
}) {
  return (
    <Select
      value={value ?? null}
      onValueChange={(id) => {
        if (id) onChange(id);
      }}
      items={players.map((player) => ({
        value: player.id,
        label: player.full_name,
      }))}
    >
      <SelectTrigger aria-label={label} className="h-11 w-full text-sm">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {players.map((player) => (
          <SelectItem
            key={player.id}
            value={player.id}
            disabled={unavailable.has(player.id)}
            className="min-h-11 text-sm"
          >
            {player.full_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
