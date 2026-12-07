"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { useState, type SubmitEvent } from "react";

import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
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
import { useOpenSlot } from "@/lib/api/slots";
import { useTournamentTeams } from "@/lib/api/tournaments";
import { fromNzInput, toNzInput } from "@/lib/dates";
import { admittedTeamIds, slotName } from "@/lib/slots";

type Team = components["schemas"]["TeamSummary"];

export function OpenSlotDialog({
  tournamentId,
  slotCount,
}: {
  tournamentId: string;
  slotCount: number;
}) {
  const [open, setOpen] = useState(false);
  const teams = useTournamentTeams(tournamentId);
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
        {/* The form mounts inside the content, so every open starts fresh. */}
        {teams.data ? (
          <OpenSlotForm
            tournamentId={tournamentId}
            teams={teams.data}
            onOpened={() => setOpen(false)}
          />
        ) : teams.isError ? (
          <ErrorState onRetry={() => teams.refetch()} />
        ) : (
          <SkeletonText lines={6} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function OpenSlotForm({
  tournamentId,
  teams,
  onOpened,
}: {
  tournamentId: string;
  teams: Team[];
  onOpened: () => void;
}) {
  const openSlot = useOpenSlot(tournamentId);
  const [opensAt] = useState(() => toNzInput(Date.now()));
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(teams.map((team) => team.id)),
  );
  const [formError, setFormError] = useState<string | null>(null);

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
    if (closes && Date.parse(fromNzInput(closes)) <= Date.now()) {
      setFormError("The cut-off must be in the future.");
      return;
    }
    if (selected.size === 0) {
      setFormError("Admit at least one team.");
      return;
    }
    setFormError(null);
    openSlot.mutate(
      {
        description: String(form.get("description")).trim() || null,
        opens_at: fromNzInput(opens),
        closes_at: closes ? fromNzInput(closes) : null,
        team_ids: admittedTeamIds(selected, teams.length),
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

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          name="description"
          maxLength={100}
          placeholder="For example, Semi-finals"
        />
        <Typography variant="caption" as="p">
          Optional. One line on what the slot is for, shown to teams.
        </Typography>
      </div>

      <fieldset className="space-y-2">
        <legend>
          <Typography variant="h4" as="span">
            Admitted teams
          </Typography>
        </legend>
        {teams.length === 0 ? (
          <Typography variant="body-sm" className="text-muted-foreground">
            This tournament has no teams yet.
          </Typography>
        ) : (
          <>
            <TeamPicker
              teams={teams}
              selected={selected}
              onChange={setSelected}
            />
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
          disabled={openSlot.isPending || teams.length === 0}
        >
          {openSlot.isPending ? "Opening…" : "Open slot"}
        </Button>
      </DialogFooter>
    </form>
  );
}
