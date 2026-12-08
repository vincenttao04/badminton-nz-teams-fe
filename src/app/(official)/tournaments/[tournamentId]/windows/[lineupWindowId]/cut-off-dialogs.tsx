"use client";

import { useState, type SubmitEvent } from "react";

import { TeamPicker } from "@/components/team-picker";
import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { components } from "@/lib/api/schema";
import { useUpdateLineupWindow } from "@/lib/api/windows";
import { formatDateTime, fromNzInput, toNzInput } from "@/lib/dates";
import { admittedTeamIds, teamChoices } from "@/lib/windows";

type LineupWindow = components["schemas"]["DashboardLineupWindow"];
type TeamChoices = ReturnType<typeof teamChoices>;

const QUICK_ADD_MINUTES = [10, 15, 30];

// Moves an open window's cut-off (or sets one if there is none).
export function ExtendCutOffDialog({
  tournamentId,
  lineupWindowId,
  name,
  cutOff,
}: {
  tournamentId: string;
  lineupWindowId: string;
  name: string;
  cutOff: string | null;
}) {
  const [open, setOpen] = useState(false);
  const title = cutOff ? "Extend cut-off" : "Set cut-off";
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        {title}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {name}.{" "}
            {cutOff
              ? `Current cut-off ${formatDateTime(cutOff)}.`
              : "No cut-off is set."}
          </DialogDescription>
        </DialogHeader>
        <CutOffForm
          tournamentId={tournamentId}
          lineupWindowId={lineupWindowId}
          cutOff={cutOff}
          submitLabel={title}
          note="Applies to every admitted team straight away."
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

// Reopens a closed window. Admitted teams are chosen in the same step.
export function ReopenLineupWindowDialog({
  tournamentId,
  lineupWindow,
  name,
}: {
  tournamentId: string;
  lineupWindow: LineupWindow;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Reopen
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reopen {name}</DialogTitle>
          <DialogDescription>
            The teams you admit can submit again until the new cut-off. A new
            submission replaces that team&apos;s earlier lineup.
          </DialogDescription>
        </DialogHeader>
        <CutOffForm
          tournamentId={tournamentId}
          lineupWindowId={lineupWindow.id}
          cutOff={null}
          submitLabel="Reopen"
          note="The Lineup Window closes again at the new cut-off."
          choices={teamChoices(lineupWindow.submissions)}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

// A new cut-off, typed or picked with quick adds. The quick adds count from
// the current cut-off, or from now if there is none or it has passed. With
// team choices, the admitted teams are saved with it.
function CutOffForm({
  tournamentId,
  lineupWindowId,
  cutOff,
  submitLabel,
  note,
  choices,
  onDone,
}: {
  tournamentId: string;
  lineupWindowId: string;
  cutOff: string | null;
  submitLabel: string;
  note: string;
  choices?: TeamChoices;
  onDone: () => void;
}) {
  const update = useUpdateLineupWindow(tournamentId, lineupWindowId);
  const [base] = useState(() =>
    Math.max(cutOff ? Date.parse(cutOff) : 0, Date.now()),
  );
  const [value, setValue] = useState(() => toNzInput(base + 15 * 60_000));
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => choices?.admitted ?? new Set(),
  );
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const closesAt = fromNzInput(value);
    if (Date.parse(closesAt) <= Date.now()) {
      setFormError("The new cut-off must be in the future.");
      return;
    }
    if (choices && selected.size === 0) {
      setFormError("Admit at least one team.");
      return;
    }
    setFormError(null);
    update.mutate(
      choices
        ? {
            closes_at: closesAt,
            team_ids: admittedTeamIds(selected, choices.teams.length),
          }
        : { closes_at: closesAt },
      { onSuccess: onDone },
    );
  }

  const error = formError ?? update.error?.message;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div role="group" aria-label="Add time" className="flex flex-wrap gap-2">
        {QUICK_ADD_MINUTES.map((minutes) => {
          const option = toNzInput(base + minutes * 60_000);
          return (
            <Button
              key={minutes}
              type="button"
              variant={value === option ? "secondary" : "outline"}
              aria-pressed={value === option}
              onClick={() => setValue(option)}
            >
              Add {minutes} min
            </Button>
          );
        })}
      </div>
      <div className="space-y-2">
        <Label htmlFor="closes_at">New cut-off</Label>
        <Input
          id="closes_at"
          type="datetime-local"
          required
          value={value}
          onChange={(e) => setValue(e.currentTarget.value)}
        />
        <Typography variant="caption" as="p">
          {note}
        </Typography>
      </div>
      {choices ? (
        <fieldset className="space-y-2">
          <legend>
            <Typography variant="h4" as="span">
              Admitted teams
            </Typography>
          </legend>
          <TeamPicker
            teams={choices.teams}
            selected={selected}
            onChange={setSelected}
            submitted={choices.submitted}
          />
        </fieldset>
      ) : null}
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Saving…" : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
