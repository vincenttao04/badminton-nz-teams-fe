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

// Shows player selections for each position in an event, using the Approved
// Team List. Doubles partners are selected separately.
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
  const picked = pickedInEvent(picks, event);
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
                picked={picked}
                onChange={(id) => onPick(event, position, "player", id)}
              />
              {isDoubles(event) ? (
                <PlayerSelect
                  label={`${label} position ${position}, partner`}
                  placeholder="Choose partner"
                  players={players}
                  value={pick.partner}
                  picked={picked}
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
  picked,
  onChange,
}: {
  label: string;
  placeholder: string;
  players: Player[];
  value: string | undefined;
  picked: ReadonlyMap<string, number>;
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
        {players.map((player) => {
          const position = picked.get(player.id);
          return (
            <SelectItem
              key={player.id}
              value={player.id}
              className="min-h-11 text-sm"
            >
              {player.full_name}
              {position !== undefined && player.id !== value ? (
                <span className="text-muted-foreground ml-auto text-xs">
                  Position {position}
                </span>
              ) : null}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
