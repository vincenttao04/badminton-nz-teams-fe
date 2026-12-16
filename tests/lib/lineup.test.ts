import { describe, expect, it } from "vitest";

import type { Event } from "@/lib/events";
import {
  entryIds,
  eventPositions,
  eventUnits,
  pickedInEvent,
  sameEntries,
  toEntries,
  toPicks,
  withPick,
  type Picks,
  type Unit,
} from "@/lib/lineup";

const player = (id: string) => ({ id, member_id: id, full_name: id });

function unit(
  event: Event,
  position: number,
  playerId: string,
  partnerId?: string,
): Unit {
  return {
    event,
    position,
    player: player(playerId),
    partner: partnerId ? player(partnerId) : null,
  };
}

// Men's Doubles pairs A & B, A & C and D & E, and one singles player.
const ab = unit("mens_doubles", 1, "a", "b");
const ac = unit("mens_doubles", 2, "a", "c");
const de = unit("mens_doubles", 3, "d", "e");
const x = unit("mens_singles", 1, "x");
const approved = [de, x, ac, ab];

describe("eventPositions", () => {
  it("lists each event's positions in tie order, skipping empty events", () => {
    const events = eventPositions({ mens_doubles: 1, mens_singles: 2 });
    expect(events.map(({ event, positions }) => [event, positions])).toEqual([
      ["mens_singles", [1, 2]],
      ["mens_doubles", [1]],
    ]);
  });
});

describe("eventUnits", () => {
  it("offers the event's units in Approved Team List order", () => {
    expect(eventUnits(approved, "mens_doubles")).toEqual([ab, ac, de]);
  });
});

describe("withPick", () => {
  it("moves a unit already picked in the same event", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_doubles", 1, ab);
    picks = withPick(picks, "mens_doubles", 2, ab);
    expect(picks).toEqual({ "mens_doubles:2": ab });
  });

  it("clears a position holding a pair that shares a player", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_doubles", 1, ab);
    picks = withPick(picks, "mens_doubles", 2, ac);
    expect(picks).toEqual({ "mens_doubles:2": ac });
  });

  it("keeps positions with no player in common", () => {
    let picks: Picks = {};
    picks = withPick(picks, "mens_doubles", 1, ab);
    picks = withPick(picks, "mens_doubles", 2, de);
    expect(picks).toEqual({ "mens_doubles:1": ab, "mens_doubles:2": de });
  });

  it("leaves the same player in other events alone", () => {
    const picks = withPick(
      { "mens_singles:1": unit("mens_singles", 1, "a") },
      "mens_doubles",
      1,
      ab,
    );
    expect(Object.keys(picks)).toEqual(["mens_singles:1", "mens_doubles:1"]);
  });

  it("does not change the picks it was given", () => {
    const picks: Picks = { "mens_doubles:1": ab };
    withPick(picks, "mens_doubles", 2, ac);
    expect(picks).toEqual({ "mens_doubles:1": ab });
  });
});

describe("pickedInEvent", () => {
  it("maps each player in the event to their position", () => {
    const picks: Picks = { "mens_doubles:2": ab, "mens_singles:1": x };
    expect([...pickedInEvent(picks, "mens_doubles")]).toEqual([
      ["a", 2],
      ["b", 2],
    ]);
  });
});

describe("toEntries and toPicks", () => {
  const tieFormat = { mens_singles: 1, mens_doubles: 2 };

  it("sends the picks in tie order, with no partner for singles", () => {
    const picks: Picks = { "mens_doubles:1": ab, "mens_singles:1": x };
    expect(toEntries(picks, tieFormat)).toEqual([
      { event: "mens_singles", position: 1, player_id: "x", partner_id: null },
      { event: "mens_doubles", position: 1, player_id: "a", partner_id: "b" },
    ]);
  });

  it("rebuilds the picks from a submitted lineup, whichever way a pair is listed", () => {
    const entries = [
      {
        event: "mens_doubles" as const,
        position: 2,
        player_id: "b",
        partner_id: "a",
      },
    ];
    expect(toPicks(entries, approved)).toEqual({ "mens_doubles:2": ab });
  });

  it("leaves a match that is not on the Approved Team List to pick again", () => {
    const entries = [
      {
        event: "mens_doubles" as const,
        position: 1,
        player_id: "b",
        partner_id: "c",
      },
    ];
    expect(toPicks(entries, approved)).toEqual({});
  });
});

describe("sameEntries", () => {
  const singles = {
    event: "mens_singles" as const,
    position: 1,
    player_id: "x",
  };
  const pair = {
    event: "mens_doubles" as const,
    position: 1,
    player_id: "a",
    partner_id: "b",
  };

  it("treats the same matches in another order as unchanged", () => {
    const flipped = { ...pair, player_id: "b", partner_id: "a" };
    expect(sameEntries([singles, pair], [flipped, singles])).toBe(true);
  });

  it("notices a different player or position", () => {
    expect(sameEntries([pair], [{ ...pair, partner_id: "c" }])).toBe(false);
    expect(sameEntries([pair], [{ ...pair, position: 2 }])).toBe(false);
    expect(sameEntries([singles, pair], [pair])).toBe(false);
  });
});

describe("entryIds", () => {
  it("turns a submitted lineup into the ids the API takes", () => {
    expect(
      entryIds([
        {
          event: "mens_doubles",
          position: 1,
          player: player("a"),
          partner: player("b"),
        },
        {
          event: "mens_singles",
          position: 1,
          player: player("x"),
          partner: null,
        },
      ]),
    ).toEqual([
      { event: "mens_doubles", position: 1, player_id: "a", partner_id: "b" },
      { event: "mens_singles", position: 1, player_id: "x", partner_id: null },
    ]);
  });
});
