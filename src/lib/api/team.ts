"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";

// The team's tournament name and the round slots it can submit to, numbered as officials see them.
// Refreshed every 30 seconds, so a slot appears when an official opens it and drops away at its cut-off.
export function useTeamSlots() {
  return useQuery({
    queryKey: ["team", "slots"],
    queryFn: () => unwrap(api.GET("/v1/lineup/slots")),
    refetchInterval: 30_000,
  });
}
