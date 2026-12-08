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

export type LineupWindowOpen = components["schemas"]["LineupWindowOpen"];
export type LineupWindowUpdate = components["schemas"]["LineupWindowUpdate"];

// Opens a Lineup Window; refreshes everything cached for the tournament.
export function useOpenLineupWindow(tournamentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LineupWindowOpen) =>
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

// One Lineup Window. Waits while the id is not yet known.
export function useLineupWindow(lineupWindowId: string | undefined) {
  return useQuery({
    queryKey: ["windows", lineupWindowId],
    queryFn: lineupWindowId
      ? () =>
          unwrap(
            api.GET("/v1/windows/{lineup_window_id}", {
              params: { path: { lineup_window_id: lineupWindowId } },
            }),
          )
      : skipToken,
  });
}

// Closes, reopens, extends, or re-admits teams for a window, then refreshes the
// window and its tournament.
export function useUpdateLineupWindow(
  tournamentId: string,
  lineupWindowId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LineupWindowUpdate) =>
      unwrap(
        api.PATCH("/v1/windows/{lineup_window_id}", {
          params: { path: { lineup_window_id: lineupWindowId } },
          body,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["windows", lineupWindowId],
        }),
      ]),
  });
}

// Deletes a window that has not opened, then refreshes its tournament.
export function useDeleteLineupWindow(
  tournamentId: string,
  lineupWindowId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(
        api.DELETE("/v1/windows/{lineup_window_id}", {
          params: { path: { lineup_window_id: lineupWindowId } },
        }),
      ),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["windows", lineupWindowId] });
      void queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId],
      });
    },
  });
}
