"use client";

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
import { useUpdateSlot } from "@/lib/api/slots";
import { formatDateTime, fromNzInput, toNzInput } from "@/lib/dates";

const QUICK_ADD_MINUTES = [10, 15, 30];

// Moves an open slot's cut-off (or sets one if there is none).
export function ExtendCutOffDialog({
  tournamentId,
  slotId,
  name,
  cutOff,
}: {
  tournamentId: string;
  slotId: string;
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
          slotId={slotId}
          cutOff={cutOff}
          reopen={false}
          submitLabel={title}
          note="Applies to every admitted team straight away."
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

// Reopens a closed slot until a new cut-off.
export function ReopenSlotDialog({
  tournamentId,
  slotId,
  name,
}: {
  tournamentId: string;
  slotId: string;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Reopen
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reopen {name}</DialogTitle>
          <DialogDescription>
            Admitted teams can submit again until the new cut-off. A new
            submission replaces that team&apos;s earlier lineup.
          </DialogDescription>
        </DialogHeader>
        <CutOffForm
          tournamentId={tournamentId}
          slotId={slotId}
          cutOff={null}
          reopen
          submitLabel="Reopen slot"
          note="Close the slot again when the late teams have submitted."
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

// A new cut-off, typed or picked with quick adds. The quick adds count from
// the current cut-off, or from now if there is none or it has passed.
function CutOffForm({
  tournamentId,
  slotId,
  cutOff,
  reopen,
  submitLabel,
  note,
  onDone,
}: {
  tournamentId: string;
  slotId: string;
  cutOff: string | null;
  reopen: boolean;
  submitLabel: string;
  note: string;
  onDone: () => void;
}) {
  const update = useUpdateSlot(tournamentId, slotId);
  const [base] = useState(() =>
    Math.max(cutOff ? Date.parse(cutOff) : 0, Date.now()),
  );
  const [value, setValue] = useState(() => toNzInput(base + 15 * 60_000));
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const closesAt = fromNzInput(value);
    if (Date.parse(closesAt) <= Date.now()) {
      setFormError("The new cut-off must be in the future.");
      return;
    }
    setFormError(null);
    update.mutate(
      reopen
        ? { status: "open", closes_at: closesAt }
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
