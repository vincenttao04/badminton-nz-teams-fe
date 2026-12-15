"use client";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { Typography } from "@/components/typography";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isNotFound } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { useTeamApprovedList, useTournamentTeamList } from "@/lib/api/team";
import { eventLabel } from "@/lib/events";

type ListedUnit = components["schemas"]["ListedUnit"];

// A team's current Approved Team List, read only: each event in tie order,
// its players and pairs in approved order, without rank numbers. The team
// picker at the top switches to another team without going back.
export function ApprovedTeamList({
  teamId,
  onTeamChange,
}: {
  teamId: string;
  onTeamChange: (teamId: string) => void;
}) {
  const teams = useTournamentTeamList();
  const list = useTeamApprovedList(teamId);
  const items = (teams.data ?? []).map(({ id, name }) => ({
    value: id,
    label: name,
  }));

  return (
    <div className="space-y-5">
      <Select
        value={teamId}
        onValueChange={(id) => {
          if (id) onTeamChange(id);
        }}
        items={items}
      >
        <SelectTrigger aria-label="Team" className="h-11 w-full text-sm">
          <SelectValue placeholder="Choose a team" />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="text-sm">
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ListBody list={list} />
    </div>
  );
}

function ListBody({ list }: { list: ReturnType<typeof useTeamApprovedList> }) {
  if (list.isError) {
    return isNotFound(list.error) ? (
      <EmptyState
        title="Team not found"
        description="It may not be in your tournament."
      />
    ) : (
      <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
    );
  }
  if (!list.data) return <SkeletonText lines={8} />;

  const { team, events } = list.data;
  if (events === null) {
    return (
      <EmptyState
        title="No Approved Team List yet"
        description={`${team.name} has no Approved Team List yet. Check again later.`}
      />
    );
  }
  return (
    <>
      {events.map(({ event, units }) => (
        <section
          key={event}
          aria-labelledby={`team-list-${event}`}
          className="space-y-2"
        >
          <div className="flex items-baseline justify-between gap-3">
            <Typography variant="h4" as="h3" id={`team-list-${event}`}>
              {eventLabel(event)}
            </Typography>
            <Typography variant="caption">{unitCount(units)}</Typography>
          </div>
          <ol className="bg-card divide-y border">
            {units.map((unit) => (
              <li
                key={`${unit.player.full_name}+${unit.partner?.full_name}`}
                className="px-4 py-2.5"
              >
                <Typography variant="body-sm" as="span" className="block">
                  {unit.player.full_name}
                </Typography>
                {unit.partner ? (
                  <Typography variant="body-sm" as="span" className="block">
                    {unit.partner.full_name}
                  </Typography>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <Typography variant="caption" as="p">
        {team.name}, in approved order. Read only.
      </Typography>
    </>
  );
}

// "4 players", or "3 pairs" in a doubles event.
function unitCount(units: ListedUnit[]) {
  const noun = units[0]?.partner ? "pair" : "player";
  return `${units.length} ${noun}${units.length === 1 ? "" : "s"}`;
}
