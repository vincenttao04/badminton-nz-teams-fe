import type { components } from "@/lib/api/schema";
import { EVENTS, type Event } from "@/lib/events";

// An approved player (singles) or pair (doubles) from the Approved Team List.
export type Unit = components["schemas"]["ApprovedEntryResponse"];
export type Player = Unit["player"];
export type LineupEntry = components["schemas"]["LineupEntryInput"];
export type TeamLineupEntry = components["schemas"]["TeamLineupEntry"];
export type TieFormat = Record<string, number>;

// The unit picked for each position, keyed by event and position.
export type Picks = Record<string, Unit>;

export function pickKey(event: Event, position: number) {
  return `${event}:${position}`;
}

// The player, and the partner in a doubles event.
export function unitPlayers(unit: Unit) {
  return unit.partner ? [unit.player, unit.partner] : [unit.player];
}

// The same players whichever is listed first, e.g. "a+b" for a pair.
function playersKey(ids: (string | null | undefined)[]) {
  return ids.filter(Boolean).sort().join("+");
}

// The positions to fill in each event, in tie order, skipping events with no
// matches.
export function eventPositions(tieFormat: TieFormat) {
  return EVENTS.map(({ key, label }) => ({
    event: key,
    label,
    positions: Array.from({ length: tieFormat[key] ?? 0 }, (_, i) => i + 1),
  })).filter(({ positions }) => positions.length > 0);
}

// An event's approved units, in Approved Team List order.
export function eventUnits(approved: Unit[], event: Event) {
  return approved
    .filter((unit) => unit.event === event)
    .sort((a, b) => a.position - b.position);
}

// Where each player is picked in an event: player id to position.
export function pickedInEvent(picks: Picks, event: Event) {
  const picked = new Map<string, number>();
  for (const [key, unit] of Object.entries(picks)) {
    const [pickEvent, position] = key.split(":");
    if (pickEvent !== event) continue;
    for (const player of unitPlayers(unit)) {
      picked.set(player.id, Number(position));
    }
  }
  return picked;
}

// Picks a unit for a position. Any other position in the event holding one of
// its players is cleared, so no one plays twice in an event.
export function withPick(
  picks: Picks,
  event: Event,
  position: number,
  unit: Unit,
): Picks {
  const ids = new Set(unitPlayers(unit).map(({ id }) => id));
  const next: Picks = {};
  for (const [key, pick] of Object.entries(picks)) {
    const clash =
      key.startsWith(`${event}:`) &&
      unitPlayers(pick).some(({ id }) => ids.has(id));
    if (!clash) next[key] = pick;
  }
  next[pickKey(event, position)] = unit;
  return next;
}

// The picks as lineup entries for the API, in tie order.
export function toEntries(picks: Picks, tieFormat: TieFormat): LineupEntry[] {
  return eventPositions(tieFormat).flatMap(({ event, positions }) =>
    positions.flatMap((position) => {
      const unit = picks[pickKey(event, position)];
      if (!unit) return [];
      return [
        {
          event,
          position,
          player_id: unit.player.id,
          partner_id: unit.partner?.id ?? null,
        },
      ];
    }),
  );
}

// Picks from a submitted lineup, so the builder starts from it. A match whose
// player or pair is not on the Approved Team List is left to pick again.
export function toPicks(entries: LineupEntry[], approved: Unit[]): Picks {
  const picks: Picks = {};
  for (const entry of entries) {
    const players = playersKey([entry.player_id, entry.partner_id]);
    const unit = approved.find(
      (unit) =>
        unit.event === entry.event &&
        playersKey(unitPlayers(unit).map(({ id }) => id)) === players,
    );
    if (unit) picks[pickKey(entry.event, entry.position)] = unit;
  }
  return picks;
}

// Whether two lineups have the same matches, in any order and whichever player
// of a pair is listed first.
export function sameEntries(a: LineupEntry[], b: LineupEntry[]) {
  const matches = (entries: LineupEntry[]) =>
    entries
      .map(
        (entry) =>
          `${entry.event}:${entry.position}:${playersKey([entry.player_id, entry.partner_id])}`,
      )
      .sort()
      .join(",");
  return matches(a) === matches(b);
}

// A submitted lineup's matches as the player ids the API takes.
export function entryIds(entries: TeamLineupEntry[]): LineupEntry[] {
  return entries.map(({ event, position, player, partner }) => ({
    event,
    position,
    player_id: player.id,
    partner_id: partner?.id ?? null,
  }));
}
