"use client";

import { useRouter } from "next/navigation";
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
import { useDeleteLineupWindow } from "@/lib/api/windows";

// Deletes a window that has not opened. It has taken no submissions, so nothing
// is lost. Once it opens it can only be closed.
export function DeleteLineupWindowDialog({
  tournamentId,
  lineupWindowId,
  name,
}: {
  tournamentId: string;
  lineupWindowId: string;
  name: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const remove = useDeleteLineupWindow(tournamentId, lineupWindowId);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) remove.reset();
      }}
    >
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            It has not opened yet, so no lineups are lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {remove.isError ? (
          <p role="alert" className="text-danger text-sm">
            {remove.error.message}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(undefined, {
                onSuccess: () => router.replace(`/tournaments/${tournamentId}`),
              })
            }
          >
            {remove.isPending ? "Deleting…" : "Delete slot"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
