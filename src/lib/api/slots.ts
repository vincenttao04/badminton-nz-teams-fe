"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

export type SlotOpen = components["schemas"]["SlotOpen"];

// Opens a round slot; refreshes everything cached for the tournament.
export function useOpenSlot(tournamentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SlotOpen) =>
      unwrap(
        api.POST("/v1/tournaments/{tournament_id}/slots", {
          params: { path: { tournament_id: tournamentId } },
          body,
        }),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId],
      }),
  });
}
