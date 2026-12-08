import type { Status } from "@/components/status-badge";
import type { components } from "@/lib/api/schema";
import { formatDateTime } from "@/lib/dates";

export type SubmissionSummary = components["schemas"]["SubmissionSummary"];
type LineupStatus = components["schemas"]["LineupStatus"];

// Lineup Windows are named by opening order: the first opened is Lineup Window 1.
export function lineupWindowName(index: number) {
  return `Lineup Window ${index + 1}`;
}

// "Opened 13 Nov 2026, 1:00 PM. Cut-off 13 Nov 2026, 2:30 PM."
// Says "Opens/Opened" depending on the current time or "No cut-off set".
export function lineupWindowTimes(
  lineupWindow: { opens_at: string; closes_at: string | null },
  now: number | null,
) {
  const opensAt = Date.parse(lineupWindow.opens_at);
  const opened = now !== null && opensAt > now ? "Opens" : "Opened";
  const cutOff = lineupWindow.closes_at
    ? `Cut-off ${formatDateTime(lineupWindow.closes_at)}.`
    : "No cut-off set.";
  return `${opened} ${formatDateTime(opensAt)}. ${cutOff}`;
}

export function lineupStatus(status: LineupStatus): Status {
  return status === "submitted" ? "approved" : status;
}

export function submissionStatus(submission: SubmissionSummary): Status {
  return submission.lineup_status
    ? lineupStatus(submission.lineup_status)
    : "outstanding";
}

// Counts cover the admitted teams only: a team taken off the window is never
// outstanding, even if it submitted before.
export function countSubmissions(submissions: SubmissionSummary[]) {
  const admitted = submissions.filter((s) => s.admitted);
  const withStatus = (status: Status) =>
    admitted.filter((s) => submissionStatus(s) === status).length;
  return {
    total: admitted.length,
    submitted: admitted.filter((s) => s.submitted).length,
    approved: withStatus("approved"),
    flagged: withStatus("flagged"),
  };
}

// "6 approved, 1 flagged", leaving out the zeros.
export function reviewSummary(counts: ReturnType<typeof countSubmissions>) {
  const parts = [
    counts.approved && `${counts.approved} approved`,
    counts.flagged && `${counts.flagged} flagged`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "No lineups";
}

// A window's teams in two lists: those in the window (admitted, or taken off after
// submitting, so their lineup stays in view) and the rest of the tournament.
export function splitTeams(submissions: SubmissionSummary[]) {
  return {
    inWindow: submissions.filter((s) => s.admitted || s.submitted),
    notInWindow: submissions.filter((s) => !s.admitted && !s.submitted),
  };
}

// The choices for a window's team picker: every team in the tournament, the ones
// the window admits now, and the ones with a lineup in it.
export function teamChoices(submissions: SubmissionSummary[]) {
  const ids = (keep: (s: SubmissionSummary) => boolean) =>
    new Set(submissions.filter(keep).map((s) => s.team_id));
  return {
    teams: submissions.map(({ team_id, team_name }) => ({
      id: team_id,
      name: team_name,
    })),
    admitted: ids((s) => s.admitted),
    submitted: ids((s) => s.submitted),
  };
}

// The dashboard's Lineup Windows: every open window in full, or the most recent
// one when none is open. The rest are listed as closed, latest first.
export function splitLineupWindows<T extends { status: string }>(
  lineupWindows: T[],
) {
  const open = lineupWindows.filter(({ status }) => status === "open");
  const current = open.length > 0 ? open : lineupWindows.slice(-1);
  const closed = lineupWindows
    .filter((lineupWindow) => !current.includes(lineupWindow))
    .reverse();
  return { current, closed };
}

// The team_ids to send for a window.
export function admittedTeamIds(
  selected: ReadonlySet<string>,
  teamCount: number,
) {
  return selected.size === teamCount ? [] : Array.from(selected); // empty array means "all teams"
}
