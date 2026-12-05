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

// Where each player is picked in an event: player id to position.
export function pickedInEvent(picks: Picks, event: Event) {
  const picked = new Map<string, number>();
  for (const [key, pick] of Object.entries(picks)) {
    const [pickEvent, position] = key.split(":");
    if (pickEvent !== event) continue;
    if (pick.player) picked.set(pick.player, Number(position));
    if (pick.partner) picked.set(pick.partner, Number(position));
  }
  return picked;
}

// Assigns a player to a position, removing them from any other position
// in the same event to prevent duplicate selections.
export function withPick(
  picks: Picks,
  event: Event,
  position: number,
  field: keyof Pick,
  playerId: string,
): Picks {
  const next: Picks = {};
  for (const [key, pick] of Object.entries(picks)) {
    next[key] = key.startsWith(`${event}:`)
      ? {
          player: pick.player === playerId ? undefined : pick.player,
          partner: pick.partner === playerId ? undefined : pick.partner,
        }
      : pick;
  }
  const key = pickKey(event, position);
  next[key] = { ...next[key], [field]: playerId };
  return next;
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
