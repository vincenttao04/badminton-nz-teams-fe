"use client";

import { Typography } from "@/components/typography";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Event } from "@/lib/events";
import {
  eventUnits,
  pickedInEvent,
  pickKey,
  unitPlayers,
  type Picks,
  type Unit,
} from "@/lib/lineup";

// One event's positions, each picked from the event's Approved Team List: a
// player in singles, a pair in doubles.
// Every unit is always offered, and each player already picked elsewhere in
// the event is tagged with their position.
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
  approved: Unit[];
  picks: Picks;
  onPick: (event: Event, position: number, unit: Unit) => void;
}) {
  const units = eventUnits(approved, event);
  const picked = pickedInEvent(picks, event);
  const done = positions.filter(
    (position) => picks[pickKey(event, position)],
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
      </div>

      {positions.map((position) => (
        <div key={position} className="flex items-start gap-3">
          <span className="text-muted-foreground w-4 pt-3 text-sm font-medium tabular-nums">
            {position}
          </span>
          <UnitSelect
            label={`${label} position ${position}`}
            position={position}
            units={units}
            value={picks[pickKey(event, position)]}
            picked={picked}
            onChange={(unit) => onPick(event, position, unit)}
          />
        </div>
      ))}
    </section>
  );
}

// A unit is identified by its place on the event's Approved Team List.
function UnitSelect({
  label,
  position,
  units,
  value,
  picked,
  onChange,
}: {
  label: string;
  position: number;
  units: Unit[];
  value: Unit | undefined;
  picked: ReadonlyMap<string, number>;
  onChange: (unit: Unit) => void;
}) {
  const items = units.map((unit) => ({
    value: String(unit.position),
    label: unitPlayers(unit)
      .map(({ full_name }) => full_name)
      .join(" & "),
  }));

  return (
    <Select
      value={value ? String(value.position) : null}
      onValueChange={(id) => {
        const unit = units.find((unit) => String(unit.position) === id);
        if (unit) onChange(unit);
      }}
      items={items}
    >
      <SelectTrigger
        aria-label={label}
        className="h-auto min-h-11 w-full text-sm whitespace-normal *:data-[slot=select-value]:line-clamp-none"
      >
        <SelectValue
          placeholder={units[0]?.partner ? "Choose pair" : "Choose player"}
        />
      </SelectTrigger>
      <SelectContent>
        {units.map((unit) => (
          <SelectItem
            key={unit.position}
            value={String(unit.position)}
            className="min-h-11 border-b py-2.5 text-sm last:border-b-0"
          >
            <span className="grid flex-1 grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 whitespace-normal">
              {unitPlayers(unit).map((player) => {
                const at = picked.get(player.id);
                return (
                  <span key={player.id} className="contents">
                    <span>{player.full_name}</span>
                    <span className="text-muted-foreground self-center text-xs">
                      {at !== undefined && at !== position
                        ? `Position ${at}`
                        : ""}
                    </span>
                  </span>
                );
              })}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
