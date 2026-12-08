"use client";

import { useEffect } from "react";

import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

export type TournamentCreate = components["schemas"]["TournamentCreate"];

// How often officials' pages refresh while a Lineup Window is open.
export const DASHBOARD_REFRESH_MS = 30_000;

// Every tournament. Officials only.
export function useTournaments() {
  return useQuery({
    queryKey: ["tournaments"],
    queryFn: () => unwrap(api.GET("/v1/tournaments")),
  });
}

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TournamentCreate) =>
      unwrap(api.POST("/v1/tournaments", { body })),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["tournaments"] }),
  });
}

// Tournaments running now. Public: team sign in starts here.
export function useActiveTournaments() {
  return useQuery({
    queryKey: ["tournaments", "active"],
    queryFn: () => unwrap(api.GET("/v1/tournaments/active")),
  });
}

// Every Lineup Window in a tournament. Waits while the id is not yet known.
export function useTournament(tournamentId: string) {
  return useQuery({
    queryKey: ["tournaments", tournamentId],
    queryFn: () =>
      unwrap(
        api.GET("/v1/tournaments/{tournament_id}", {
          params: { path: { tournament_id: tournamentId } },
        }),
      ),
  });
}

// All Lineup Windows in a tournament and each team's latest submission.
// Refreshes every 30 seconds while windows are open, and when a cut-off passes.
// Stops refreshing once all windows are closed.
export function useDashboard(tournamentId: string | undefined) {
  const query = useQuery({
    queryKey: ["tournaments", tournamentId, "dashboard"],
    queryFn: tournamentId
      ? () =>
          unwrap(
            api.GET("/v1/tournaments/{tournament_id}/dashboard", {
              params: { path: { tournament_id: tournamentId } },
            }),
          )
      : skipToken,
    refetchInterval: ({ state }) =>
      state.data?.windows.some(({ status }) => status === "open")
        ? DASHBOARD_REFRESH_MS
        : false,
  });

  const cutOffs = (query.data?.windows ?? []).flatMap(
    ({ status, closes_at }) =>
      status === "open" && closes_at ? [Date.parse(closes_at)] : [],
  );
  const nextCutOff = cutOffs.length > 0 ? Math.min(...cutOffs) : null;
  const { refetch } = query;
  useEffect(() => {
    if (nextCutOff === null) return;
    // A second after the cut-off, so the server agrees the window has closed.
    const timer = setTimeout(() => refetch(), nextCutOff - Date.now() + 1000);
    return () => clearTimeout(timer);
  }, [nextCutOff, refetch]);

  return query;
}

// A tournament's teams. Public while it runs; officials can read it any time.
export function useTournamentTeams(tournamentId: string) {
  return useQuery({
    queryKey: ["tournaments", tournamentId, "teams"],
    queryFn: () =>
      unwrap(
        api.GET("/v1/tournaments/{tournament_id}/teams", {
          params: { path: { tournament_id: tournamentId } },
        }),
      ),
  });
}
