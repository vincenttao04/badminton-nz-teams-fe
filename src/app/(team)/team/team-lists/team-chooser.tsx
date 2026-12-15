"use client";

import { CaretRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { Typography } from "@/components/typography";
import { Input } from "@/components/ui/input";
import type { components } from "@/lib/api/schema";
import { useSession } from "@/lib/api/session";
import { useTournamentTeamList } from "@/lib/api/team";

type TournamentTeam = components["schemas"]["TournamentTeamResponse"];

// Every team in the tournament, the team's own first, found by name or
// association. Choosing one opens its Approved Team List.
export function TeamChooser({
  onSelect,
}: {
  onSelect: (teamId: string) => void;
}) {
  const teams = useTournamentTeamList();
  const { data: session } = useSession();
  const [query, setQuery] = useState("");

  if (teams.isError) {
    return (
      <ErrorState
        message={teams.error.message}
        onRetry={() => teams.refetch()}
      />
    );
  }
  if (!teams.data) return <SkeletonText lines={6} />;

  const search = query.trim().toLowerCase();
  const found = teams.data.filter(({ name, association }) =>
    `${name} ${association}`.toLowerCase().includes(search),
  );
  const own = found.filter(({ id }) => id === session?.id);
  const others = found.filter(({ id }) => id !== session?.id);

  return (
    <div className="space-y-4">
      <div className="relative">
        <MagnifyingGlassIcon
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          type="search"
          aria-label="Find a team"
          placeholder="Find a team"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 pl-9 text-sm md:text-sm"
        />
      </div>
      {found.length === 0 ? (
        <EmptyState
          title="No team found"
          description="Check the spelling, or search by association."
        />
      ) : null}
      <TeamGroup label="Your team" teams={own} onSelect={onSelect} />
      <TeamGroup
        label={`Other teams (${others.length})`}
        teams={others}
        onSelect={onSelect}
      />
    </div>
  );
}

function TeamGroup({
  label,
  teams,
  onSelect,
}: {
  label: string;
  teams: TournamentTeam[];
  onSelect: (teamId: string) => void;
}) {
  if (teams.length === 0) return null;
  return (
    <section className="space-y-2">
      <Typography variant="label" as="h3" className="text-muted-foreground">
        {label}
      </Typography>
      <ul className="bg-card divide-y border">
        {teams.map((team) => (
          <li key={team.id}>
            <button
              type="button"
              className="hover:bg-muted flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left"
              onClick={() => onSelect(team.id)}
            >
              <span className="space-y-0.5">
                <Typography variant="h4" as="span" className="block">
                  {team.name}
                </Typography>
                <Typography variant="caption" className="block">
                  {team.association}
                </Typography>
              </span>
              <CaretRightIcon
                aria-hidden
                className="text-muted-foreground size-4 shrink-0"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
