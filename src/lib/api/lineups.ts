"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";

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
