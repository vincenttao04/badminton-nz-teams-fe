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

export type TournamentCreate = components["schemas"]["TournamentCreate"];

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

// Every slot in a tournament. Waits while the id is not yet known.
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

export function useDashboard(tournamentId: string | undefined) {
  return useQuery({
    queryKey: ["tournaments", tournamentId, "dashboard"],
    queryFn: tournamentId
      ? () =>
          unwrap(
            api.GET("/v1/tournaments/{tournament_id}/dashboard", {
              params: { path: { tournament_id: tournamentId } },
            }),
          )
      : skipToken,
    refetchInterval: 30_000,
  });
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
