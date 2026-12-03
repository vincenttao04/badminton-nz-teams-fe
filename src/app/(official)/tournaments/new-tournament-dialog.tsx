"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { useState, type SubmitEvent } from "react";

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
import { useCreateTournament } from "@/lib/api/tournaments";
import { endOfNzDay, fromNzInput } from "@/lib/dates";
import { EVENTS, type Event } from "@/lib/events";

export function NewTournamentDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon aria-hidden data-icon="inline-start" />
        New tournament
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New tournament</DialogTitle>
          <DialogDescription>
            Teams can sign in while it runs, from the first day to the last.
          </DialogDescription>
        </DialogHeader>
        {/* Inside the content, so every open starts from a fresh form. */}
        <NewTournamentForm onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function NewTournamentForm({ onCreated }: { onCreated: () => void }) {
  const create = useCreateTournament();
  const [matches, setMatches] = useState<Record<Event, string>>({
    mens_singles: "1",
    womens_singles: "1",
    mens_doubles: "1",
    womens_doubles: "1",
    mixed_doubles: "1",
  });
  const [datesError, setDatesError] = useState<string | null>(null);
  const total = EVENTS.reduce((sum, { key }) => sum + Number(matches[key]), 0);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const startsOn = String(form.get("starts_on"));
    const endsOn = String(form.get("ends_on"));
    // Dates as yyyy-mm-dd compare correctly as strings.
    if (endsOn < startsOn) {
      setDatesError("The last day must be on or after the first day.");
      return;
    }
    setDatesError(null);
    create.mutate(
      {
        name: String(form.get("name")).trim(),
        starts_at: fromNzInput(startsOn),
        ends_at: endOfNzDay(endsOn),
        mens_singles_matches: Number(matches.mens_singles),
        womens_singles_matches: Number(matches.womens_singles),
        mens_doubles_matches: Number(matches.mens_doubles),
        womens_doubles_matches: Number(matches.womens_doubles),
        mixed_doubles_matches: Number(matches.mixed_doubles),
      },
      { onSuccess: onCreated },
    );
  }

  const error = datesError ?? create.error?.message;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="starts_on">First day</Label>
          <Input id="starts_on" name="starts_on" type="date" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ends_on">Last day</Label>
          <Input id="ends_on" name="ends_on" type="date" required />
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend>
          <Typography variant="h4" as="span">
            Tie Format
          </Typography>
        </legend>
        <Typography variant="caption" as="p">
          Matches each Tie has per Event.
        </Typography>
        {EVENTS.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between gap-3">
            <Label htmlFor={key}>{label}</Label>
            <Input
              id={key}
              type="number"
              inputMode="numeric"
              min={0}
              max={20}
              step={1}
              required
              value={matches[key]}
              onChange={(e) =>
                setMatches({ ...matches, [key]: e.currentTarget.value })
              }
              className="w-20 tabular-nums"
            />
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 border-t pt-2">
          <Typography variant="body-sm" as="span">
            Matches per Tie
          </Typography>
          <Typography variant="data">{total}</Typography>
        </div>
      </fieldset>
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      ) : total === 0 ? (
        <p className="text-muted-foreground text-sm">
          Add at least one match to the Tie Format.
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={create.isPending || total === 0}>
          {create.isPending ? "Creating…" : "Create tournament"}
        </Button>
      </DialogFooter>
    </form>
  );
}
