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

// The team's tournament name and the round slots it can submit to, numbered as officials see them.
// Refreshed every 30 seconds, so a slot appears when an official opens it and drops away at its cut-off.
export function useTeamSlots() {
  return useQuery({
    queryKey: ["team", "slots"],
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

// The team's current lineup in a slot it can submit to. Waits while there is
// no slot to ask about.
export function useTeamLineup(slotId: string | undefined) {
  return useQuery({
    queryKey: ["team", "slots", slotId, "lineup"],
    queryFn: slotId
      ? () =>
          unwrap(
            api.GET("/v1/lineup/windows/{lineup_window_id}", {
              params: { path: { lineup_window_id: slotId } },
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

// Submits a lineup, then refreshes the team's slots and lineups.
export function useSubmitLineup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LineupSubmit) =>
      unwrap(api.POST("/v1/lineup/submit", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["team"] }),
  });
}
