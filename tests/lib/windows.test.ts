import { describe, expect, it } from "vitest";

import { fromNzInput } from "@/lib/dates";
import {
  admittedTeamIds,
  countSubmissions,
  CUT_OFF_AFTER_OPENING_MINUTES,
  lineupStatus,
  lineupWindowName,
  lineupWindowTimes,
  OPENS_IN_MINUTES,
  openWindowDefaults,
  openWindowTimesError,
  reviewSummary,
  splitLineupWindows,
  splitTeams,
  teamChoices,
  submissionStatus,
  type SubmissionSummary,
} from "@/lib/windows";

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

describe("lineupWindowName", () => {
  it("numbers windows from 1 in opening order", () => {
    expect(lineupWindowName(0)).toBe("Lineup Window 1");
  });
});

describe("lineupWindowTimes", () => {
  const lineupWindow = {
    opens_at: "2026-11-13T00:00:00Z",
    closes_at: "2026-11-13T01:30:00Z",
  };

  it("says Opened once the window has opened", () => {
    expect(
      lineupWindowTimes(lineupWindow, Date.parse("2026-11-13T00:30:00Z")),
    ).toBe("Opened 13 Nov 2026, 1:00 PM. Cut-off 13 Nov 2026, 2:30 PM.");
  });

  it("says Opens before the window opens", () => {
    expect(
      lineupWindowTimes(lineupWindow, Date.parse("2026-11-12T23:00:00Z")),
    ).toMatch(/^Opens /);
  });

  it("switches from Opens to Opened at the exact opening time", () => {
    const opensAt = Date.parse(lineupWindow.opens_at);
    expect(lineupWindowTimes(lineupWindow, opensAt - 1)).toMatch(/^Opens /);
    expect(lineupWindowTimes(lineupWindow, opensAt)).toMatch(/^Opened /);
  });

  it("says Opened while the current time is unknown", () => {
    expect(lineupWindowTimes(lineupWindow, null)).toMatch(/^Opened /);
  });

  it("says when no cut-off is set", () => {
    expect(
      lineupWindowTimes({ ...lineupWindow, closes_at: null }, null),
    ).toMatch(/No cut-off set\.$/);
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

describe("openWindowDefaults", () => {
  // On a whole minute, so the minute-precision inputs lose nothing.
  const now = Date.parse("2026-11-13T00:05:00Z");

  it("opens soon and sets the cut-off a fixed time after opening", () => {
    const { opensAt, closesAt } = openWindowDefaults(now);
    const opens = Date.parse(fromNzInput(opensAt));
    const closes = Date.parse(fromNzInput(closesAt));
    expect(opens - now).toBe(OPENS_IN_MINUTES * 60_000);
    expect(closes - opens).toBe(CUT_OFF_AFTER_OPENING_MINUTES * 60_000);
  });

  it("starts with times the form accepts", () => {
    const { opensAt, closesAt } = openWindowDefaults(now);
    expect(openWindowTimesError(opensAt, closesAt, now)).toBeNull();
  });
});

describe("openWindowTimesError", () => {
  const now = Date.parse("2026-11-13T00:00:00Z"); // 1:00 PM in New Zealand
  const opensAt = "2026-11-13T13:10";
  const closesAt = "2026-11-13T15:10";

  it("accepts a cut-off after the opening time and in the future", () => {
    expect(openWindowTimesError(opensAt, closesAt, now)).toBeNull();
  });

  it("requires an opening time", () => {
    expect(openWindowTimesError("", closesAt, now)).toBe(
      "Enter the opening time.",
    );
  });

  it("requires a cut-off", () => {
    expect(openWindowTimesError(opensAt, "", now)).toBe("Enter the cut-off.");
  });

  it("rejects a cut-off at or before the opening time", () => {
    const message = "The cut-off must be after the Lineup Window opens.";
    expect(openWindowTimesError(opensAt, opensAt, now)).toBe(message);
    expect(openWindowTimesError(opensAt, "2026-11-13T13:09", now)).toBe(
      message,
    );
  });

  it("rejects a cut-off that is not in the future", () => {
    expect(
      openWindowTimesError("2026-11-13T12:00", "2026-11-13T13:00", now),
    ).toBe("The cut-off must be in the future.");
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

describe("splitLineupWindows", () => {
  const lineupWindow = (id: string, status: "open" | "closed") => ({
    id,
    status,
  });

  it("shows every open window and lists the rest as closed, latest first", () => {
    const lineupWindows = [
      lineupWindow("1", "closed"),
      lineupWindow("2", "closed"),
      lineupWindow("3", "open"),
    ];
    const { current, closed } = splitLineupWindows(lineupWindows);
    expect(current.map(({ id }) => id)).toEqual(["3"]);
    expect(closed.map(({ id }) => id)).toEqual(["2", "1"]);
  });

  it("shows two open windows in opening order and keeps both out of the closed list", () => {
    const lineupWindows = [
      lineupWindow("1", "closed"),
      lineupWindow("2", "open"),
      lineupWindow("3", "closed"),
      lineupWindow("4", "open"),
    ];
    const { current, closed } = splitLineupWindows(lineupWindows);
    expect(current.map(({ id }) => id)).toEqual(["2", "4"]);
    expect(closed.map(({ id }) => id)).toEqual(["3", "1"]);
  });

  it("shows the most recent window when none is open, and lists it only once", () => {
    const lineupWindows = [
      lineupWindow("1", "closed"),
      lineupWindow("2", "closed"),
    ];
    const { current, closed } = splitLineupWindows(lineupWindows);
    expect(current.map(({ id }) => id)).toEqual(["2"]);
    expect(closed.map(({ id }) => id)).toEqual(["1"]);
  });

  it("shows nothing for a tournament with no windows", () => {
    expect(splitLineupWindows([])).toEqual({ current: [], closed: [] });
  });
});

describe("splitTeams", () => {
  it("keeps a team taken off the window with its lineup, and lists the rest apart", () => {
    const admitted = submission(null);
    const takenOff = submission("submitted", false);
    const other = submission(null, false);
    const { inWindow, notInWindow } = splitTeams([admitted, takenOff, other]);
    expect(inWindow).toEqual([admitted, takenOff]);
    expect(notInWindow).toEqual([other]);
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
