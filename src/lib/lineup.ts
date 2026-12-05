import type { components } from "@/lib/api/schema";
import { EVENTS, type Event } from "@/lib/events";

type ApprovedEntry = components["schemas"]["ApprovedEntryResponse"];
export type Player = ApprovedEntry["player"];
export type LineupEntry = components["schemas"]["LineupEntryInput"];
export type TieFormat = Record<string, number>;

// What a team has picked for one position: the player and partner.
// Picks are keyed by event and position.
export type Pick = { player?: string; partner?: string };
export type Picks = Record<string, Pick>;

export function pickKey(event: Event, position: number) {
  return `${event}:${position}`;
}

export function isDoubles(event: Event) {
  return !event.endsWith("_singles");
}

// Positions to fill in each event, in tie order, skipping events with no matches.
export function eventPositions(tieFormat: TieFormat) {
  return EVENTS.map(({ key, label }) => ({
    event: key,
    label,
    positions: Array.from({ length: tieFormat[key] ?? 0 }, (_, i) => i + 1),
  })).filter(({ positions }) => positions.length > 0);
}

// The players an event's Approved Team List offers, in its order.
export function eventPlayers(approved: ApprovedEntry[], event: Event) {
  const players = new Map<string, Player>();
  approved
    .filter((entry) => entry.event === event)
    .sort((a, b) => a.position - b.position)
    .forEach(({ player, partner }) => {
      for (const p of [player, partner]) {
        if (p && !players.has(p.id)) players.set(p.id, p);
      }
    });
  return [...players.values()];
}

// Whether a position is filled correctly: a player, plus a partner in
// doubles.
export function isComplete(event: Event, pick: Pick | undefined) {
  return Boolean(pick?.player && (!isDoubles(event) || pick.partner));
}

// TODO: Keep already picked players selectable, but if they are picked again, remove from other positions.

// Gets players picked in other positions of the event, so they can't be
// selected again in the current position.
export function pickedInEvent(picks: Picks, event: Event, except?: number) {
  const picked = new Set<string>();
  for (const [key, pick] of Object.entries(picks)) {
    const [pickEvent, position] = key.split(":");
    if (pickEvent !== event || Number(position) === except) continue;
    if (pick.player) picked.add(pick.player);
    if (pick.partner) picked.add(pick.partner);
  }
  return picked;
}

// The complete picks as lineup entries for the API, in tie order.
export function toEntries(picks: Picks, tieFormat: TieFormat): LineupEntry[] {
  return eventPositions(tieFormat).flatMap(({ event, positions }) =>
    positions.flatMap((position) => {
      const pick = picks[pickKey(event, position)];
      if (!pick?.player || !isComplete(event, pick)) return [];
      return [
        {
          event,
          position,
          player_id: pick.player,
          partner_id: isDoubles(event) ? (pick.partner ?? null) : null,
        },
      ];
    }),
  );
}

// Picks from a submitted lineup, so the builder starts from it.
export function toPicks(entries: LineupEntry[]): Picks {
  return Object.fromEntries(
    entries.map((entry) => [
      pickKey(entry.event, entry.position),
      { player: entry.player_id, partner: entry.partner_id ?? undefined },
    ]),
  );
}
