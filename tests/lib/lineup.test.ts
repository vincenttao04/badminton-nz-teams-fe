import { describe, expect, it } from "vitest";

import type { components } from "@/lib/api/schema";
import type { Event } from "@/lib/events";
import {
  eventPlayers,
  eventPositions,
  isComplete,
  pickedInEvent,
  toEntries,
  toPicks,
  withPick,
  type Picks,
} from "@/lib/lineup";

type ApprovedEntry = components["schemas"]["ApprovedEntryResponse"];

const player = (id: string) => ({ id, member_id: id, full_name: id });

function unit(
  event: Event,
  position: number,
  playerId: string,
  partnerId?: string,
): ApprovedEntry {
  return {
    event,
    position,
    player: player(playerId),
    partner: partnerId ? player(partnerId) : null,
  };
}

describe("eventPositions", () => {
  it("lists each event's positions in tie order, skipping empty events", () => {
    const events = eventPositions({ mens_doubles: 1, mens_singles: 2 });
    expect(events.map(({ event, positions }) => [event, positions])).toEqual([
      ["mens_singles", [1, 2]],
      ["mens_doubles", [1]],
    ]);
  });
});

describe("eventPlayers", () => {
  it("offers each of the event's players once, in list order", () => {
    const approved = [
      unit("mens_doubles", 2, "c", "a"),
      unit("mens_doubles", 1, "a", "b"),
      unit("mens_singles", 1, "x"),
    ];
    expect(eventPlayers(approved, "mens_doubles").map(({ id }) => id)).toEqual([
      "a",
      "b",
      "c",
    ]);
  });
});

describe("isComplete", () => {
  it("needs a player in singles and a pair in doubles", () => {
    expect(isComplete("mens_singles", { player: "a" })).toBe(true);
    expect(isComplete("mens_doubles", { player: "a" })).toBe(false);
    expect(isComplete("mens_doubles", { player: "a", partner: "b" })).toBe(
      true,
    );
    expect(isComplete("mens_singles", undefined)).toBe(false);
  });
});

describe("withPick", () => {
  it("moves a player already picked in the same event", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_singles", 1, "player", "a");
    picks = withPick(picks, "mens_singles", 2, "player", "a");
    expect(picks["mens_singles:1"].player).toBeUndefined();
    expect(picks["mens_singles:2"].player).toBe("a");
  });

  it("leaves the same player in other events alone", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_doubles", 1, "player", "a");
    picks = withPick(picks, "mens_singles", 1, "player", "a");
    expect(picks["mens_doubles:1"].player).toBe("a");
    expect(picks["mens_singles:1"].player).toBe("a");
  });

  it("moves a partner to player within the same pair", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_doubles", 1, "partner", "a");
    picks = withPick(picks, "mens_doubles", 1, "player", "a");
    expect(picks["mens_doubles:1"]).toEqual({ player: "a" });
  });

  it("does not change the picks it was given", () => {
    const picks: Picks = { "mens_singles:1": { player: "a" } };
    withPick(picks, "mens_singles", 2, "player", "a");
    expect(picks).toEqual({ "mens_singles:1": { player: "a" } });
  });
});

describe("pickedInEvent", () => {
  it("maps each player in the event to their position", () => {
    const picks: Picks = {
      "mens_doubles:2": { player: "a", partner: "b" },
      "mens_singles:1": { player: "c" },
    };
    expect([...pickedInEvent(picks, "mens_doubles")]).toEqual([
      ["a", 2],
      ["b", 2],
    ]);
  });
});

describe("toEntries and toPicks", () => {
  const tieFormat = { mens_singles: 2, mens_doubles: 1 };

  it("sends complete picks only, in tie order", () => {
    const picks: Picks = {
      "mens_doubles:1": { player: "c", partner: "d" },
      "mens_singles:2": { player: "b" },
      "mens_singles:1": { player: "a", partner: "stale" },
    };
    expect(toEntries(picks, tieFormat)).toEqual([
      { event: "mens_singles", position: 1, player_id: "a", partner_id: null },
      { event: "mens_singles", position: 2, player_id: "b", partner_id: null },
      { event: "mens_doubles", position: 1, player_id: "c", partner_id: "d" },
    ]);
  });

  it("leaves out a pair missing its partner", () => {
    const picks: Picks = { "mens_doubles:1": { player: "c" } };
    expect(toEntries(picks, tieFormat)).toEqual([]);
  });

  it("rebuilds the picks from a submitted lineup", () => {
    const picks: Picks = {
      "mens_singles:1": { player: "a" },
      "mens_doubles:1": { player: "c", partner: "d" },
    };
    expect(toEntries(toPicks(toEntries(picks, tieFormat)), tieFormat)).toEqual(
      toEntries(picks, tieFormat),
    );
  });
});
