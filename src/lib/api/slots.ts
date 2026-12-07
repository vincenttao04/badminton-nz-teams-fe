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

export type SlotOpen = components["schemas"]["SlotOpen"];
export type SlotUpdate = components["schemas"]["SlotUpdate"];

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

// One round slot. Waits while the id is not yet known.
export function useSlot(slotId: string | undefined) {
  return useQuery({
    queryKey: ["slots", slotId],
    queryFn: slotId
      ? () =>
          unwrap(
            api.GET("/v1/slots/{slot_id}", {
              params: { path: { slot_id: slotId } },
            }),
          )
      : skipToken,
  });
}

// The teams a slot admits.
export function useSlotTeams(slotId: string) {
  return useQuery({
    queryKey: ["slots", slotId, "teams"],
    queryFn: () =>
      unwrap(
        api.GET("/v1/slots/{slot_id}/teams", {
          params: { path: { slot_id: slotId } },
        }),
      ),
  });
}

// Closes, reopens, extends, or re-admits teams for a slot, then refreshes the
// slot and its tournament.
export function useUpdateSlot(tournamentId: string, slotId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SlotUpdate) =>
      unwrap(
        api.PATCH("/v1/slots/{slot_id}", {
          params: { path: { slot_id: slotId } },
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
        api.DELETE("/v1/slots/{slot_id}", {
          params: { path: { slot_id: slotId } },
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
