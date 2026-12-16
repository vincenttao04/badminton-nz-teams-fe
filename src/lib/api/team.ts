"use client";

import {
  keepPreviousData,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import type { LineupEntry } from "@/lib/lineup";

type LineupSubmit = components["schemas"]["LineupSubmitRequest"];

// The team's tournament name and the opened Lineup Windows that admit it or hold its lineup, open or
// closed, numbered as officials see them. Refreshed every 30 seconds, so a window appears when it opens
// and moves to the past windows at its cut-off.
export function useTeamLineupWindows() {
  return useQuery({
    queryKey: ["team", "windows"],
    queryFn: () => unwrap(api.GET("/v1/lineup/windows")),
    refetchInterval: 30_000,
  });
}

// The tie format and the team's Approved Team List, to build a lineup from.
export function useLineupContext() {
  return useQuery({
    queryKey: ["team", "context"],
    queryFn: () => unwrap(api.GET("/v1/lineup/context")),
  });
}

// The team's latest lineup in a Lineup Window, open or closed. Waits while there
// is no window to ask about.
export function useTeamLineup(lineupWindowId: string | undefined) {
  return useQuery({
    queryKey: ["team", "windows", lineupWindowId, "lineup"],
    queryFn: lineupWindowId
      ? () =>
          unwrap(
            api.GET("/v1/lineup/windows/{lineup_window_id}", {
              params: { path: { lineup_window_id: lineupWindowId } },
            }),
          )
      : skipToken,
  });
}

// The rules engine's check of a lineup as it is being built; saves nothing.
// The last result stays on screen while the next one loads.
export function useLineupCheck(entries: LineupEntry[]) {
  return useQuery({
    queryKey: ["team", "check", entries],
    queryFn: () => unwrap(api.POST("/v1/lineup/check", { body: { entries } })),
    placeholderData: keepPreviousData,
  });
}

// Submits a lineup, then refreshes the team's windows and lineups.
export function useSubmitLineup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LineupSubmit) =>
      unwrap(api.POST("/v1/lineup/submit", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["team"] }),
  });
}

// Every team in the team's tournament, its own included, to open their lists.
export function useTournamentTeamList() {
  return useQuery({
    queryKey: ["team", "teams"],
    queryFn: () => unwrap(api.GET("/v1/lineup/teams")),
  });
}

// A team's current Approved Team List, read only. Its events are null when the
// team has no list yet.
export function useTeamApprovedList(teamId: string) {
  return useQuery({
    queryKey: ["team", "teams", teamId, "approved-list"],
    queryFn: () =>
      unwrap(
        api.GET("/v1/lineup/teams/{team_id}/approved-list", {
          params: { path: { team_id: teamId } },
        }),
      ),
  });
}
