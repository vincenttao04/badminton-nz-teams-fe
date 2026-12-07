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

// Adds, changes, or removes a slot's one-line description.
export function DescriptionDialog({
  tournamentId,
  slotId,
  name,
  description,
}: {
  tournamentId: string;
  slotId: string;
  name: string;
  description: string | null;
}) {
  const [open, setOpen] = useState(false);
  const update = useUpdateSlot(tournamentId, slotId);
  const title = description ? "Edit description" : "Add description";

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // An empty description removes it.
    update.mutate(
      { description: String(form.get("description")).trim() },
      { onSuccess: () => setOpen(false) },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) update.reset();
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        {title}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {name}. One line on what the slot is for, shown to teams.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="slot-description">Description</Label>
            <Input
              id="slot-description"
              name="description"
              maxLength={100}
              defaultValue={description ?? ""}
              placeholder="For example, Semi-finals"
            />
            <Typography variant="caption" as="p">
              Leave it empty to remove it.
            </Typography>
          </div>
          {update.isError ? (
            <p role="alert" className="text-danger text-sm">
              {update.error.message}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
