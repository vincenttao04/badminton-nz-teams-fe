"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import { DASHBOARD_REFRESH_MS } from "@/lib/api/tournaments";

// A submitted lineup in full, with a fresh check against the team's Approved Team List.
// Officials only.
export function useLineup(lineupId: string) {
  return useQuery({
    queryKey: ["lineups", lineupId],
    queryFn: () =>
      unwrap(
        api.GET("/v1/lineups/{lineup_id}", {
          params: { path: { lineup_id: lineupId } },
        }),
      ),
  });
}

// Every version the lineup's team submitted in its Lineup Window, newest first.
// Officials only. Refreshes with the dashboard while the window is open, so a
// new version shows up.
export function useLineupVersions(lineupId: string, poll: boolean) {
  return useQuery({
    queryKey: ["lineups", lineupId, "versions"],
    queryFn: () =>
      unwrap(
        api.GET("/v1/lineups/{lineup_id}/versions", {
          params: { path: { lineup_id: lineupId } },
        }),
      ),
    refetchInterval: poll ? DASHBOARD_REFRESH_MS : false,
  });
}
