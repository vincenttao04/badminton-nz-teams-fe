"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { components } from "@/lib/api/schema";
import { formatTime } from "@/lib/dates";
import {
  countSubmissions,
  splitTeams,
  submissionStatus,
  type SubmissionSummary,
} from "@/lib/windows";

type LineupWindow = components["schemas"]["DashboardLineupWindow"];

// Every admitted team's latest submission, teams yet to submit first.
export function SubmissionsTable({
  lineupWindow,
}: {
  lineupWindow: LineupWindow;
}) {
  const counts = countSubmissions(lineupWindow.submissions);
  const { inWindow, notInWindow } = splitTeams(lineupWindow.submissions);
  // A stable sort keeps the backend's name order within each group.
  const rows = [...inWindow].sort(
    (a, b) => Number(a.submitted) - Number(b.submitted),
  );

  return (
    <>
      <section aria-labelledby="submissions" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <Typography variant="h2" id="submissions">
            Submissions
          </Typography>
          <Typography variant="body-sm">
            <strong className="tabular-nums">{counts.submitted}</strong>{" "}
            submitted,{" "}
            <strong className="tabular-nums">
              {counts.total - counts.submitted}
            </strong>{" "}
            not submitted, of {counts.total} admitted teams
          </Typography>
        </div>

        {rows.length === 0 ? (
          <Typography variant="body-sm" className="text-muted-foreground">
            This Lineup Window has no admitted teams.
          </Typography>
        ) : (
          <>
            <div className="bg-card hidden border md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>
                      <span className="sr-only">Lineup</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.team_id}>
                      <TableCell className="font-medium">
                        {row.team_name}
                      </TableCell>
                      <TableCell>
                        <Badges row={row} />
                      </TableCell>
                      {row.lineup_id && row.submitted_at ? (
                        <>
                          <TableCell className="tabular-nums">
                            {row.version}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatTime(row.submitted_at)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Link
                              href={`/lineups/${row.lineup_id}`}
                              className="text-link hover:underline"
                            >
                              Review
                            </Link>
                          </TableCell>
                        </>
                      ) : (
                        <TableCell
                          colSpan={3}
                          className="text-muted-foreground"
                        >
                          No lineup yet
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="space-y-2 md:hidden">
              {rows.map((row) => (
                <li
                  key={row.team_id}
                  className="bg-card flex flex-wrap items-center justify-between gap-3 border p-4"
                >
                  <span className="space-y-1">
                    <Typography variant="h4" as="span" className="block">
                      {row.team_name}
                    </Typography>
                    <Typography variant="caption" className="block">
                      {row.submitted_at
                        ? `Version ${row.version}, ${formatTime(row.submitted_at)}`
                        : "No lineup yet"}
                    </Typography>
                  </span>
                  <span className="flex flex-wrap items-center gap-3">
                    <Badges row={row} />
                    {row.lineup_id ? (
                      <Link
                        href={`/lineups/${row.lineup_id}`}
                        className="text-link inline-flex min-h-11 items-center text-sm font-medium hover:underline"
                      >
                        Review
                      </Link>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {notInWindow.length > 0 ? (
        <section aria-labelledby="not-in-window" className="space-y-2">
          <Typography variant="h3" as="h2" id="not-in-window">
            Not in this Lineup Window
          </Typography>
          <Typography variant="caption" as="p">
            The tournament&apos;s other teams. Admit them with Manage teams, or
            when you reopen the Lineup Window.
          </Typography>
          <ul className="bg-card divide-y border">
            {notInWindow.map((team) => (
              <li
                key={team.team_id}
                className="flex min-h-11 items-center justify-between gap-3 px-4 py-2"
              >
                <Typography variant="body-sm" as="span">
                  {team.team_name}
                </Typography>
                <StatusBadge status="not_admitted" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

// A team's lineup status, marked Not admitted if it was taken off the window.
function Badges({ row }: { row: SubmissionSummary }) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      {row.admitted ? null : <StatusBadge status="not_admitted" />}
      <StatusBadge status={submissionStatus(row)} />
    </span>
  );
}
