import { describe, expect, it } from "vitest";

import {
  admittedTeamIds,
  countSubmissions,
  lineupStatus,
  reviewSummary,
  slotName,
  slotWindow,
  splitSlots,
  splitTeams,
  teamChoices,
  submissionStatus,
  type SubmissionSummary,
} from "@/lib/slots";

function submission(
  lineup_status: SubmissionSummary["lineup_status"],
  admitted = true,
): SubmissionSummary {
  const submitted = lineup_status !== null;
  return {
    team_id: crypto.randomUUID(),
    team_name: "Team",
    admitted,
    submitted,
    lineup_id: submitted ? crypto.randomUUID() : null,
    version: submitted ? 1 : null,
    lineup_status,
    submitted_at: submitted ? "2026-11-13T01:30:00Z" : null,
  };
}

describe("slotName", () => {
  it("numbers slots from 1 in opening order", () => {
    expect(slotName(0)).toBe("Round Slot 1");
  });
});

describe("slotWindow", () => {
  const slot = {
    opens_at: "2026-11-13T00:00:00Z",
    closes_at: "2026-11-13T01:30:00Z",
  };

  it("says Opened once the slot has opened", () => {
    expect(slotWindow(slot, Date.parse("2026-11-13T00:30:00Z"))).toBe(
      "Opened 13 Nov 2026, 1:00 PM. Cut-off 13 Nov 2026, 2:30 PM.",
    );
  });

  it("says Opens before the slot opens", () => {
    expect(slotWindow(slot, Date.parse("2026-11-12T23:00:00Z"))).toMatch(
      /^Opens /,
    );
  });

  it("says Opened while the current time is unknown", () => {
    expect(slotWindow(slot, null)).toMatch(/^Opened /);
  });

  it("says when no cut-off is set", () => {
    expect(slotWindow({ ...slot, closes_at: null }, null)).toMatch(
      /No cut-off set\.$/,
    );
  });
});

describe("statuses", () => {
  it("shows a lineup that passed the rules engine as approved", () => {
    expect(lineupStatus("submitted")).toBe("approved");
    expect(lineupStatus("flagged")).toBe("flagged");
  });

  it("shows a team with no lineup as outstanding", () => {
    expect(submissionStatus(submission(null))).toBe("outstanding");
    expect(submissionStatus(submission("submitted"))).toBe("approved");
  });
});

describe("countSubmissions and reviewSummary", () => {
  it("counts each status and leaves zeros out of the summary", () => {
    const counts = countSubmissions([
      submission("submitted"),
      submission("submitted"),
      submission("flagged"),
      submission(null),
    ]);
    expect(counts).toEqual({ total: 4, submitted: 3, approved: 2, flagged: 1 });
    expect(reviewSummary(counts)).toBe("2 approved, 1 flagged");
    expect(reviewSummary(countSubmissions([submission("flagged")]))).toBe(
      "1 flagged",
    );
  });

  it("says No lineups when nothing has been submitted", () => {
    expect(reviewSummary(countSubmissions([submission(null)]))).toBe(
      "No lineups",
    );
  });

  it("counts admitted teams only", () => {
    const counts = countSubmissions([
      submission(null),
      submission("submitted", false),
      submission(null, false),
    ]);
    expect(counts).toEqual({ total: 1, submitted: 0, approved: 0, flagged: 0 });
  });
});

describe("admittedTeamIds", () => {
  it("sends an empty list when every team is admitted", () => {
    expect(admittedTeamIds(new Set(["a", "b"]), 2)).toEqual([]);
  });

  it("sends the chosen teams otherwise", () => {
    expect(admittedTeamIds(new Set(["a"]), 2)).toEqual(["a"]);
  });
});

describe("splitSlots", () => {
  const slot = (id: string, status: "open" | "closed") => ({ id, status });

  it("shows every open slot and lists the rest as closed, latest first", () => {
    const slots = [slot("1", "closed"), slot("2", "closed"), slot("3", "open")];
    const { current, closed } = splitSlots(slots);
    expect(current.map(({ id }) => id)).toEqual(["3"]);
    expect(closed.map(({ id }) => id)).toEqual(["2", "1"]);
  });

  it("shows the most recent slot when none is open, and lists it only once", () => {
    const slots = [slot("1", "closed"), slot("2", "closed")];
    const { current, closed } = splitSlots(slots);
    expect(current.map(({ id }) => id)).toEqual(["2"]);
    expect(closed.map(({ id }) => id)).toEqual(["1"]);
  });

  it("shows nothing for a tournament with no slots", () => {
    expect(splitSlots([])).toEqual({ current: [], closed: [] });
  });
});

describe("splitTeams", () => {
  it("keeps a team taken off the slot with its lineup, and lists the rest apart", () => {
    const admitted = submission(null);
    const takenOff = submission("submitted", false);
    const other = submission(null, false);
    const { inSlot, notInSlot } = splitTeams([admitted, takenOff, other]);
    expect(inSlot).toEqual([admitted, takenOff]);
    expect(notInSlot).toEqual([other]);
  });
});

describe("teamChoices", () => {
  it("offers every team, with the admitted ones and those with a lineup", () => {
    const admitted = submission("submitted");
    const other = submission(null, false);
    const choices = teamChoices([admitted, other]);
    expect(choices.teams.map(({ id }) => id)).toEqual([
      admitted.team_id,
      other.team_id,
    ]);
    expect([...choices.admitted]).toEqual([admitted.team_id]);
    expect([...choices.submitted]).toEqual([admitted.team_id]);
  });
});
