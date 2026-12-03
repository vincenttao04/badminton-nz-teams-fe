"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { useState, type SubmitEvent } from "react";

import { SkeletonText } from "@/components/loading-skeleton";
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
import { useOpenSlot } from "@/lib/api/slots";
import { useTournamentTeams } from "@/lib/api/tournaments";
import { fromNzInput, toNzInput } from "@/lib/dates";
import { slotName } from "@/lib/slots";

export function OpenSlotDialog({
  tournamentId,
  slotCount,
}: {
  tournamentId: string;
  slotCount: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon aria-hidden data-icon="inline-start" />
        Open round slot
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Open round slot</DialogTitle>
          <DialogDescription>
            This will be {slotName(slotCount)}. Admitted teams can submit until
            the cut-off.
          </DialogDescription>
        </DialogHeader>
        {/* Inside the content, so every open starts from a fresh form. */}
        <OpenSlotForm
          tournamentId={tournamentId}
          onOpened={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function OpenSlotForm({
  tournamentId,
  onOpened,
}: {
  tournamentId: string;
  onOpened: () => void;
}) {
  const teams = useTournamentTeams(tournamentId);
  const openSlot = useOpenSlot(tournamentId);
  const [opensAt] = useState(() => toNzInput(Date.now()));
  // Every team starts admitted; this holds the ones unticked.
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  const [formError, setFormError] = useState<string | null>(null);

  const allTeams = teams.data ?? [];
  const admitted = allTeams.filter((team) => !excluded.has(team.id));

  function toggle(teamId: string) {
    const next = new Set(excluded);
    if (!next.delete(teamId)) next.add(teamId);
    setExcluded(next);
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const opens = String(form.get("opens_at"));
    const closes = String(form.get("closes_at"));
    // Input values (yyyy-mm-ddThh:mm) compare correctly as strings.
    if (closes && closes <= opens) {
      setFormError("The cut-off must be after the slot opens.");
      return;
    }
    if (admitted.length === 0) {
      setFormError("Admit at least one team.");
      return;
    }
    setFormError(null);
    openSlot.mutate(
      {
        opens_at: fromNzInput(opens),
        closes_at: closes ? fromNzInput(closes) : null,
        // With every team ticked, send none: the slot then admits all teams,
        // including any added later.
        team_ids:
          admitted.length === allTeams.length
            ? null
            : admitted.map((team) => team.id),
      },
      { onSuccess: onOpened },
    );
  }

  const error = formError ?? openSlot.error?.message;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="opens_at">Opens at</Label>
          <Input
            id="opens_at"
            name="opens_at"
            type="datetime-local"
            defaultValue={opensAt}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="closes_at">Cut-off</Label>
          <Input id="closes_at" name="closes_at" type="datetime-local" />
          <Typography variant="caption" as="p">
            Optional. You can set or extend it later.
          </Typography>
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend>
          <Typography variant="h4" as="span">
            Admitted teams
          </Typography>
        </legend>
        {teams.isError ? (
          <p role="alert" className="text-danger text-sm">
            We could not load the teams.{" "}
            <button
              type="button"
              className="underline"
              onClick={() => teams.refetch()}
            >
              Try again
            </button>
          </p>
        ) : !teams.data ? (
          <SkeletonText lines={4} />
        ) : allTeams.length === 0 ? (
          <Typography variant="body-sm" className="text-muted-foreground">
            This tournament has no teams yet.
          </Typography>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <Typography variant="caption">
                {admitted.length} of {allTeams.length} selected
              </Typography>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setExcluded(
                    excluded.size === 0
                      ? new Set(allTeams.map((team) => team.id))
                      : new Set(),
                  )
                }
              >
                {excluded.size === 0 ? "Clear all" : "Select all"}
              </Button>
            </div>
            <div className="grid gap-x-4 sm:grid-cols-2">
              {allTeams.map((team) => (
                <label
                  key={team.id}
                  className="flex min-h-9 items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={!excluded.has(team.id)}
                    onChange={() => toggle(team.id)}
                    className="accent-primary size-4"
                  />
                  {team.name}
                </label>
              ))}
            </div>
            <Typography variant="caption" as="p">
              Only the teams playing this round. A team that is not selected
              cannot submit.
            </Typography>
          </>
        )}
      </fieldset>

      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button
          type="submit"
          disabled={openSlot.isPending || allTeams.length === 0}
        >
          {openSlot.isPending ? "Opening…" : "Open slot"}
        </Button>
      </DialogFooter>
    </form>
  );
}
