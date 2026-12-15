"use client";

import { CheckCircleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { ActionBar } from "@/components/action-bar";
import { BackLink } from "@/components/back-link";
import { CheckResult } from "@/components/check-result";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Typography } from "@/components/typography";
import { Button, buttonVariants } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import {
  useLineupCheck,
  useLineupContext,
  useSubmitLineup,
  useTeamLineup,
  useTeamLineupWindows,
} from "@/lib/api/team";
import { formatDateTime } from "@/lib/dates";
import type { Event } from "@/lib/events";
import {
  entryIds,
  eventPositions,
  sameEntries,
  toEntries,
  toPicks,
  withPick,
  type LineupEntry,
  type Picks,
  type Unit,
} from "@/lib/lineup";
import { lineupStatus, teamCanSubmit } from "@/lib/windows";

import { TeamListsDrawer } from "../../../team-lists/team-lists-drawer";
import {
  TeamListsToggle,
  WithTeamLists,
} from "../../../team-lists/team-lists-column";
import { EventPicks } from "./event-picks";

type LineupContext = components["schemas"]["LineupContextResponse"];
type Submitted = components["schemas"]["LineupSubmitResponse"];

const backLink = <BackLink href="/team">Lineup Windows</BackLink>;

// The team builds its Tie Lineup for an open Lineup Window: every position picked
// from the Approved Team List, checked as it goes, and submitted once the
// check passes. A lineup already submitted is the starting point for new versions.
export function LineupBuilder({ lineupWindowId }: { lineupWindowId: string }) {
  const lineupWindows = useTeamLineupWindows();
  const context = useLineupContext();
  const lineupWindow = lineupWindows.data?.windows.find(
    (item) => item.id === lineupWindowId && teamCanSubmit(item),
  );
  const current = useTeamLineup(
    lineupWindow?.lineup ? lineupWindowId : undefined,
  );
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  // The team open in Team lists, kept while the team stays on this page.
  const [listTeamId, setListTeamId] = useState<string | null>(null);
  const [listsOpen, setListsOpen] = useState(false);

  const error = lineupWindows.error ?? context.error ?? current.error;
  if (error) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState
          message={error.message}
          onRetry={() => {
            lineupWindows.refetch();
            context.refetch();
            // The lineup query waits until the window has a lineup.
            if (lineupWindow?.lineup) current.refetch();
          }}
        />
      </div>
    );
  }
  if (
    !lineupWindows.data ||
    !context.data ||
    (lineupWindow?.lineup && !current.data)
  ) {
    return <SkeletonText lines={8} />;
  }
  if (!lineupWindow) {
    const listed = lineupWindows.data.windows.find(
      ({ id }) => id === lineupWindowId,
    );
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="This Lineup Window is not open"
          description="It may have closed, or your team may no longer be admitted to it."
          action={
            listed?.lineup ? (
              <Link
                href={`/team/windows/${lineupWindowId}`}
                className={buttonVariants({ variant: "outline" })}
              >
                View your lineup
              </Link>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    // On a computer, the Team lists button at the top opens Team lists
    // beside the builder, lined up with the heading below the back link. On
    // smaller screens it opens from the button in the bottom bar.
    <WithTeamLists
      open={listsOpen}
      onOpenChange={setListsOpen}
      teamId={listTeamId}
      onTeamChange={setListTeamId}
      className="lg:mt-[4.25rem]"
    >
      <div className="space-y-6">
        {backLink}
        <PageHeader
          title="Tie Lineup"
          actions={
            <TeamListsToggle open={listsOpen} onOpenChange={setListsOpen} />
          }
          description={
            <>
              {lineupWindow.description ? (
                <span className="text-foreground block">
                  {lineupWindow.description}
                </span>
              ) : null}
              {`Lineup Window ${lineupWindow.number}. Cut-off ${formatDateTime(lineupWindow.closes_at)}.`}
            </>
          }
        />

        {submitted ? (
          <div className="border-success/30 bg-success-subtle flex gap-3 border p-4">
            <CheckCircleIcon
              aria-hidden
              className="text-success mt-0.5 size-5 shrink-0"
            />
            <div className="space-y-1" role="status">
              <Typography variant="h4" as="p">
                Lineup submitted
              </Typography>
              <Typography variant="body-sm">
                Version {submitted.version}, received{" "}
                {formatDateTime(submitted.submitted_at)}.{" "}
                {submitted.result.ok
                  ? "No issues found."
                  : "The check found issues."}{" "}
                You can change it until the cut-off.
              </Typography>
            </div>
          </div>
        ) : lineupWindow.lineup ? (
          <div className="bg-card flex items-center justify-between gap-3 border p-4">
            <div className="space-y-1">
              <Typography variant="h4" as="p">
                Your current lineup
              </Typography>
              <Typography variant="caption" as="p">
                Version {lineupWindow.lineup.version}, submitted{" "}
                {formatDateTime(lineupWindow.lineup.submitted_at)}. Submitting
                again replaces it.
              </Typography>
            </div>
            <StatusBadge status={lineupStatus(lineupWindow.lineup.status)} />
          </div>
        ) : null}

        {/* Keyed by version, so the picks restart from each new submission. */}
        <BuilderForm
          key={current.data?.version ?? 0}
          lineupWindowId={lineupWindow.id}
          context={context.data}
          initial={entryIds(current.data?.entries ?? [])}
          onSubmitted={(result) => {
            setSubmitted(result);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          teamLists={
            <TeamListsDrawer
              teamId={listTeamId}
              onTeamChange={setListTeamId}
              className="h-11 lg:hidden"
            />
          }
        />
      </div>
    </WithTeamLists>
  );
}

function BuilderForm({
  lineupWindowId,
  context,
  initial,
  onSubmitted,
  teamLists,
}: {
  lineupWindowId: string;
  context: LineupContext;
  initial: LineupEntry[];
  onSubmitted: (result: Submitted) => void;
  // The Team lists button, beside Submit where a phone thumb reaches it.
  teamLists: ReactNode;
}) {
  const { tie_format, approved_list } = context;
  const [picks, setPicks] = useState<Picks>(() =>
    toPicks(initial, approved_list),
  );
  const events = useMemo(() => eventPositions(tie_format), [tie_format]);
  const entries = useMemo(
    () => toEntries(picks, tie_format),
    [picks, tie_format],
  );
  const total = events.reduce(
    (sum, { positions }) => sum + positions.length,
    0,
  );

  // Check once the team pauses, not on every pick.
  const [checked, setChecked] = useState(entries);
  useEffect(() => {
    const timer = setTimeout(() => setChecked(entries), 400);
    return () => clearTimeout(timer);
  }, [entries]);
  const check = useLineupCheck(checked);
  const submit = useSubmitLineup();

  const upToDate = checked === entries && !check.isFetching && !!check.data;
  const complete = entries.length === total;
  // Submitting the current lineup again would change nothing.
  const unchanged = initial.length > 0 && sameEntries(entries, initial);
  const ready = complete && !unchanged && upToDate && check.data?.ok === true;

  function pick(event: Event, position: number, unit: Unit) {
    setPicks((prev) => withPick(prev, event, position, unit));
  }

  return (
    <>
      <Typography variant="body-sm" className="text-muted-foreground">
        Options are listed in Approved Team List order. Keep that order within
        each event.
      </Typography>

      {events.map(({ event, label, positions }) => (
        <EventPicks
          key={event}
          event={event}
          label={label}
          positions={positions}
          approved={approved_list}
          picks={picks}
          onPick={pick}
        />
      ))}

      <section aria-labelledby="check" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <Typography variant="h2" id="check">
            Check
          </Typography>
          <Typography variant="caption">
            {upToDate ? "Updates as you build" : "Checking…"}
          </Typography>
        </div>
        {check.isError ? (
          <p role="alert" className="text-danger text-sm">
            We could not check the lineup.{" "}
            <button
              type="button"
              className="underline"
              onClick={() => check.refetch()}
            >
              Try again
            </button>
          </p>
        ) : check.data ? (
          <CheckResult result={check.data} />
        ) : (
          <SkeletonText lines={2} />
        )}
      </section>

      {/* The one action kept in reach. */}
      <ActionBar>
        {submit.isError ? (
          <p role="alert" className="text-danger text-sm">
            {submit.error.message}
          </p>
        ) : null}
        <div className="flex gap-2">
          {teamLists}
          <Button
            size="lg"
            className="h-11 flex-1"
            disabled={!ready || submit.isPending}
            onClick={() =>
              submit.mutate(
                { lineup_window_id: lineupWindowId, entries },
                { onSuccess: onSubmitted },
              )
            }
          >
            {submit.isPending ? "Submitting…" : "Submit lineup"}
          </Button>
        </div>
        <Typography variant="caption" as="p" className="text-center">
          {!complete
            ? `Pick every position to submit: ${entries.length} of ${total} done.`
            : unchanged
              ? "No changes to submit."
              : !upToDate
                ? "Checking…"
                : check.data?.ok
                  ? "Ready to submit."
                  : "Fix the issues above to submit."}
        </Typography>
      </ActionBar>
    </>
  );
}
