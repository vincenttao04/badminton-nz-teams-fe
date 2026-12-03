import type { Status } from "@/components/status-badge";
import type { components } from "@/lib/api/schema";

export type SubmissionSummary = components["schemas"]["SubmissionSummary"];

// Slots are named by opening order: the first opened is Round Slot 1.
export function slotName(index: number) {
  return `Round Slot ${index + 1}`;
}

export function submissionStatus(submission: SubmissionSummary): Status {
  return submission.lineup_status ?? "outstanding";
}

export function countSubmissions(submissions: SubmissionSummary[]) {
  const withStatus = (status: Status) =>
    submissions.filter((s) => submissionStatus(s) === status).length;
  return {
    total: submissions.length,
    submitted: submissions.filter((s) => s.submitted).length,
    approved: withStatus("approved"),
    flagged: withStatus("flagged"),
    toReview: withStatus("submitted"),
  };
}

// "6 approved, 1 flagged, 1 to review", leaving out the zeros.
export function reviewSummary(counts: ReturnType<typeof countSubmissions>) {
  const parts = [
    counts.approved && `${counts.approved} approved`,
    counts.flagged && `${counts.flagged} flagged`,
    counts.toReview && `${counts.toReview} to review`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Nothing to review";
}
