"use client";

import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

export type SlotOpen = components["schemas"]["LineupWindowOpen"];
export type SlotUpdate = components["schemas"]["LineupWindowUpdate"];

// Opens a round slot; refreshes everything cached for the tournament.
export function useOpenSlot(tournamentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SlotOpen) =>
      unwrap(
        api.POST("/v1/tournaments/{tournament_id}/windows", {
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

// One round slot. Waits while the id is not yet known.
export function useSlot(slotId: string | undefined) {
  return useQuery({
    queryKey: ["slots", slotId],
    queryFn: slotId
      ? () =>
          unwrap(
            api.GET("/v1/windows/{lineup_window_id}", {
              params: { path: { lineup_window_id: slotId } },
            }),
          )
      : skipToken,
  });
}

// Closes, reopens, extends, or re-admits teams for a slot, then refreshes the
// slot and its tournament.
export function useUpdateSlot(tournamentId: string, slotId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SlotUpdate) =>
      unwrap(
        api.PATCH("/v1/windows/{lineup_window_id}", {
          params: { path: { lineup_window_id: slotId } },
          body,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId],
        }),
        queryClient.invalidateQueries({ queryKey: ["slots", slotId] }),
      ]),
  });
}

// Deletes a slot that has not opened, then refreshes its tournament.
export function useDeleteSlot(tournamentId: string, slotId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(
        api.DELETE("/v1/windows/{lineup_window_id}", {
          params: { path: { lineup_window_id: slotId } },
        }),
      ),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["slots", slotId] });
      void queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId],
      });
    },
  });
}
