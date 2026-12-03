"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { formatDateTime, formatDuration, formatTime } from "@/lib/dates";
import { countSubmissions, submissionStatus } from "@/lib/slots";
import { useNow } from "@/lib/use-now";

type Slot = components["schemas"]["DashboardSlot"] & { name: string };

// An open slot in detail: its window, how many teams have submitted, the time
// left to the cut-off, and each admitted team's latest submission.
export function CurrentSlot({
  tournamentId,
  slot,
}: {
  tournamentId: string;
  slot: Slot;
}) {
  const now = useNow();
  const counts = countSubmissions(slot.submissions);
  const opensAt = Date.parse(slot.opens_at);
  const closesAt = slot.closes_at ? Date.parse(slot.closes_at) : null;
  const headingId = `slot-${slot.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="bg-card space-y-4 border p-4 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="h2" id={headingId}>
              {slot.name}
            </Typography>
            <StatusBadge status="open" />
          </div>
          <Typography variant="body-sm" className="text-muted-foreground">
            {now !== null && opensAt > now ? "Opens" : "Opened"}{" "}
            {formatDateTime(opensAt)}.{" "}
            {closesAt
              ? `Cut-off ${formatDateTime(closesAt)}.`
              : "No cut-off set."}
          </Typography>
        </div>
        <Link
          href={`/tournaments/${tournamentId}/slots/${slot.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          View slot
        </Link>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <Typography variant="body-sm">
          <strong className="tabular-nums">{counts.submitted}</strong> of{" "}
          {counts.total} submitted
        </Typography>
        <Typography variant="body-sm">
          <strong className="tabular-nums">
            {counts.total - counts.submitted}
          </strong>{" "}
          not submitted
        </Typography>
        {closesAt && now !== null ? (
          closesAt > now ? (
            <Typography variant="body-sm">
              <strong className="tabular-nums">
                {formatDuration(closesAt - now)}
              </strong>{" "}
              to cut-off
            </Typography>
          ) : (
            <Typography variant="body-sm" className="text-warning font-medium">
              Cut-off passed. Close the slot to run the final check.
            </Typography>
          )
        ) : null}
      </div>

      {slot.submissions.length > 0 ? (
        <ul className="divide-y border-t">
          {slot.submissions.map((submission) => (
            <li
              key={submission.team_id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2"
            >
              <Typography variant="body-sm" as="span">
                {submission.team_name}
              </Typography>
              <span className="flex items-center gap-3">
                <StatusBadge status={submissionStatus(submission)} />
                {submission.submitted_at ? (
                  <Typography variant="caption">
                    {formatTime(submission.submitted_at)}
                  </Typography>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Typography variant="body-sm" className="text-muted-foreground">
          This tournament has no teams yet.
        </Typography>
      )}
    </section>
  );
}
