"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";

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
import { formatDateTime } from "@/lib/dates";
import { countSubmissions, reviewSummary } from "@/lib/windows";

type LineupWindow = components["schemas"]["DashboardLineupWindow"] & {
  name: string;
};

// Closed Lineup Windows as history, latest first: a table on a computer, cards
// on a phone.
export function ClosedLineupWindows({
  tournamentId,
  lineupWindows,
}: {
  tournamentId: string;
  lineupWindows: LineupWindow[];
}) {
  const rows = lineupWindows.map((lineupWindow) => {
    const counts = countSubmissions(lineupWindow.submissions);
    return {
      ...lineupWindow,
      href: `/tournaments/${tournamentId}/windows/${lineupWindow.id}`,
      cutOff: lineupWindow.closes_at
        ? formatDateTime(lineupWindow.closes_at)
        : "None",
      submitted: `${counts.submitted} of ${counts.total}`,
      review: reviewSummary(counts),
    };
  });

  return (
    <section aria-labelledby="closed-windows" className="space-y-3">
      <Typography variant="h2" id="closed-windows">
        Closed Lineup Windows
      </Typography>

      <div className="bg-card hidden border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lineup Window</TableHead>
              <TableHead>Cut-off</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <span className="block font-medium">{row.name}</span>
                  {row.description ? (
                    <Typography variant="caption">{row.description}</Typography>
                  ) : null}
                </TableCell>
                <TableCell>{row.cutOff}</TableCell>
                <TableCell className="tabular-nums">{row.submitted}</TableCell>
                <TableCell>{row.review}</TableCell>
                <TableCell className="text-right">
                  <Link href={row.href} className="text-link hover:underline">
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-2 md:hidden">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={row.href}
              className="bg-card hover:bg-muted flex items-center justify-between gap-3 border p-4"
            >
              <span className="space-y-1">
                <Typography variant="h4" as="span" className="block">
                  {row.name}
                </Typography>
                {row.description ? (
                  <Typography variant="body-sm" as="span" className="block">
                    {row.description}
                  </Typography>
                ) : null}
                <Typography variant="caption" className="block">
                  Cut-off {row.cutOff}. {row.submitted} submitted.
                </Typography>
                <Typography variant="body-sm" as="span" className="block">
                  {row.review}
                </Typography>
              </span>
              <CaretRightIcon
                aria-hidden
                className="text-muted-foreground size-4 shrink-0"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
