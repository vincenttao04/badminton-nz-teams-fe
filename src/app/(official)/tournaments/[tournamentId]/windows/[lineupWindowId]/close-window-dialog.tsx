"use client";

import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { useUpdateLineupWindow } from "@/lib/api/windows";

type LineupWindow = components["schemas"]["DashboardLineupWindow"];

// Closing stops submissions now: the cut-off moves to the moment it closes.
export function CloseLineupWindowDialog({
  tournamentId,
  lineupWindow,
  name,
}: {
  tournamentId: string;
  lineupWindow: LineupWindow;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const update = useUpdateLineupWindow(tournamentId, lineupWindow.id);
  const outstanding = lineupWindow.submissions
    .filter((submission) => submission.admitted && !submission.submitted)
    .map((submission) => submission.team_name);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) update.reset();
      }}
    >
      <AlertDialogTrigger render={<Button />}>Close</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Close {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            No more submissions are accepted, and the cut-off moves to now. Each
            team&apos;s latest lineup is the one that counts.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {outstanding.length > 0 ? (
          <div className="border-warning/30 bg-warning-subtle space-y-1 border p-3 text-sm">
            <p className="font-medium">
              {outstanding.length === 1
                ? "1 team has not submitted"
                : `${outstanding.length} teams have not submitted`}
            </p>
            <p className="text-muted-foreground">
              {outstanding.join(", ")}. You can reopen the Lineup Window later.
            </p>
          </div>
        ) : null}
        {update.isError ? (
          <p role="alert" className="text-danger text-sm">
            {update.error.message}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={update.isPending}
            onClick={() =>
              update.mutate(
                { status: "closed" },
                { onSuccess: () => setOpen(false) },
              )
            }
          >
            {update.isPending ? "Closing…" : "Close"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
