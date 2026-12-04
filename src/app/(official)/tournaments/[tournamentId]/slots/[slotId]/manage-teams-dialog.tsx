"use client";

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
import type { components } from "@/lib/api/schema";
import { useSlotTeams, useUpdateSlot } from "@/lib/api/slots";
import { useTournamentTeams } from "@/lib/api/tournaments";
import { admittedTeamIds } from "@/lib/slots";

type Team = components["schemas"]["TeamSummary"];
type Slot = components["schemas"]["DashboardSlot"];

// Changes which teams may submit to an open slot.
export function ManageTeamsDialog({
  tournamentId,
  slot,
  name,
}: {
  tournamentId: string;
  slot: Slot;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const teams = useTournamentTeams(tournamentId);
  const slotTeams = useSlotTeams(slot.id);
  const submitted = new Set(
    slot.submissions.filter((s) => s.submitted).map((s) => s.team_id),
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Manage teams
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage admitted teams</DialogTitle>
          <DialogDescription>
            {name}. Only admitted teams can submit to this slot.
          </DialogDescription>
        </DialogHeader>
        {/* Form mounts inside the content; every open starts fresh. */}
        {teams.data && slotTeams.data ? (
          <ManageTeamsForm
            tournamentId={tournamentId}
            slotId={slot.id}
            teams={teams.data}
            admitted={
              slotTeams.data.admits_all ? teams.data : slotTeams.data.teams
            }
            submitted={submitted}
            onSaved={() => setOpen(false)}
          />
        ) : teams.isError || slotTeams.isError ? (
          <ErrorState
            onRetry={() => {
              teams.refetch();
              slotTeams.refetch();
            }}
          />
        ) : (
          <SkeletonText lines={6} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ManageTeamsForm({
  tournamentId,
  slotId,
  teams,
  admitted,
  submitted,
  onSaved,
}: {
  tournamentId: string;
  slotId: string;
  teams: Team[];
  admitted: Team[];
  submitted: ReadonlySet<string>;
  onSaved: () => void;
}) {
  const update = useUpdateSlot(tournamentId, slotId);
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(admitted.map((team) => team.id)),
  );
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected.size === 0) {
      setFormError("Admit at least one team.");
      return;
    }
    setFormError(null);
    update.mutate(
      { team_ids: admittedTeamIds(selected, teams.length) },
      { onSuccess: onSaved },
    );
  }

  const error = formError ?? update.error?.message;

  // TODO: address this: "A team you remove can no longer submit, and its lineup no longer shows in this slot."
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <TeamPicker
        teams={teams}
        selected={selected}
        onChange={setSelected}
        submitted={submitted}
      />
      <Typography variant="caption" as="p">
        A team you remove can no longer submit, and its lineup no longer shows
        in this slot.
      </Typography>
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save teams"}
        </Button>
      </DialogFooter>
    </form>
  );
}
