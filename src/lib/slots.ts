import type { Status } from "@/components/status-badge";
import type { components } from "@/lib/api/schema";
import { formatDateTime } from "@/lib/dates";

export type SubmissionSummary = components["schemas"]["SubmissionSummary"];
type LineupStatus = components["schemas"]["LineupStatus"];

// Slots are named by opening order: the first opened is Round Slot 1.
export function slotName(index: number) {
  return `Round Slot ${index + 1}`;
}

// "Opened 13 Nov 2026, 1:00 PM. Cut-off 13 Nov 2026, 2:30 PM."
// Says "Opens/Opened" depending on the current time or "No cut-off set".
export function slotWindow(
  slot: { opens_at: string; closes_at: string | null },
  now: number | null,
) {
  const opensAt = Date.parse(slot.opens_at);
  const opened = now !== null && opensAt > now ? "Opens" : "Opened";
  const cutOff = slot.closes_at
    ? `Cut-off ${formatDateTime(slot.closes_at)}.`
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

export function countSubmissions(submissions: SubmissionSummary[]) {
  const withStatus = (status: Status) =>
    submissions.filter((s) => submissionStatus(s) === status).length;
  return {
    total: submissions.length,
    submitted: submissions.filter((s) => s.submitted).length,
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

// The dashboard's slots: every open slot in full, or the most recent one when
// none is open. The rest are listed as closed, latest first.
export function splitSlots<T extends { status: string }>(slots: T[]) {
  const open = slots.filter((slot) => slot.status === "open");
  const current = open.length > 0 ? open : slots.slice(-1);
  const closed = slots.filter((slot) => !current.includes(slot)).reverse();
  return { current, closed };
}

// The team_ids to send for a slot.
export function admittedTeamIds(
  selected: ReadonlySet<string>,
  teamCount: number,
) {
  return selected.size === teamCount ? [] : Array.from(selected); // empty array means "all teams"
}
