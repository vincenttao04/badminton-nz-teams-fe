"use client";

import { Typography } from "@/components/typography";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";

type Team = components["schemas"]["TeamSummary"];

// Ticks the teams admitted to a Lineup Window, with a count and a select all.
// Teams in `submitted` are marked, so an official sees who has a lineup.
export function TeamPicker({
  teams,
  selected,
  onChange,
  submitted,
}: {
  teams: Team[];
  selected: ReadonlySet<string>;
  onChange: (next: ReadonlySet<string>) => void;
  submitted?: ReadonlySet<string>;
}) {
  const allSelected = selected.size === teams.length;

  function toggle(teamId: string) {
    const next = new Set(selected);
    if (!next.delete(teamId)) next.add(teamId);
    onChange(next);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Typography variant="caption">
          {selected.size} of {teams.length} selected
        </Typography>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange(
              allSelected ? new Set() : new Set(teams.map((team) => team.id)),
            )
          }
        >
          {allSelected ? "Clear all" : "Select all"}
        </Button>
      </div>
      <div className="grid gap-x-4 sm:grid-cols-2">
        {teams.map((team) => (
          <label
            key={team.id}
            className="flex min-h-9 items-center gap-2 text-sm"
          >
            <input
              type="checkbox"
              checked={selected.has(team.id)}
              onChange={() => toggle(team.id)}
              className="accent-primary size-4"
            />
            <span className="flex-1">{team.name}</span>
            {submitted?.has(team.id) ? (
              <Typography variant="caption">Submitted</Typography>
            ) : null}
          </label>
        ))}
      </div>
    </div>
  );
}
