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
import type { components } from "@/lib/api/schema";
import { useUpdateLineupWindow } from "@/lib/api/windows";
import { admittedTeamIds, teamChoices } from "@/lib/windows";

type LineupWindow = components["schemas"]["DashboardLineupWindow"];

// Changes which teams may submit to an open window.
export function ManageTeamsDialog({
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
        Manage teams
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage admitted teams</DialogTitle>
          <DialogDescription>
            {name}. Only admitted teams can submit to this Lineup Window.
          </DialogDescription>
        </DialogHeader>
        {/* Form mounts inside the content; every open starts fresh. */}
        <ManageTeamsForm
          tournamentId={tournamentId}
          lineupWindow={lineupWindow}
          onSaved={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ManageTeamsForm({
  tournamentId,
  lineupWindow,
  onSaved,
}: {
  tournamentId: string;
  lineupWindow: LineupWindow;
  onSaved: () => void;
}) {
  const update = useUpdateLineupWindow(tournamentId, lineupWindow.id);
  const { teams, admitted, submitted } = teamChoices(lineupWindow.submissions);
  const [selected, setSelected] = useState<ReadonlySet<string>>(admitted);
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
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <TeamPicker
        teams={teams}
        selected={selected}
        onChange={setSelected}
        submitted={submitted}
      />
      <Typography variant="caption" as="p">
        A team you remove can no longer submit. A lineup it already submitted
        stays in this Lineup Window.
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
