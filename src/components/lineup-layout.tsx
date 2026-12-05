import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { components } from "@/lib/api/schema";
import { EVENTS } from "@/lib/events";

type Entry = components["schemas"]["LineupEntryDetailResponse"];
type ValidationResult = components["schemas"]["ValidationResult"];

// A lineup in tie order: each event, its positions, and the player or pair with Member IDs.
// Positions named in a finding are tinted.
export function LineupLayout({
  entries,
  result,
}: {
  entries: Entry[];
  result?: ValidationResult;
}) {
  const flagged = new Set(
    (result?.findings ?? []).map(
      ({ location }) => `${location.event}:${location.position}`,
    ),
  );
  const groups = EVENTS.map(({ key, label }) => ({
    label,
    entries: entries
      .filter((entry) => entry.event === key)
      .sort((a, b) => a.position - b.position),
  })).filter((group) => group.entries.length > 0);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Event</TableHead>
          <TableHead>Position</TableHead>
          <TableHead>Player or pair</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((group) =>
          group.entries.map((entry, index) => {
            const key = `${entry.event}:${entry.position}`;
            return (
              <TableRow
                key={key}
                className={flagged.has(key) ? "bg-danger-subtle" : undefined}
              >
                {index === 0 ? (
                  <TableHead
                    scope="rowgroup"
                    rowSpan={group.entries.length}
                    className="align-top"
                  >
                    {group.label}
                  </TableHead>
                ) : null}
                <TableCell className="tabular-nums">{entry.position}</TableCell>
                <TableCell>
                  {[entry.player, entry.partner].map((player) =>
                    player ? (
                      <span key={player.id} className="block">
                        {player.full_name}{" "}
                        <span className="text-muted-foreground tabular-nums">
                          {player.member_id}
                        </span>
                      </span>
                    ) : null,
                  )}
                </TableCell>
              </TableRow>
            );
          }),
        )}
      </TableBody>
    </Table>
  );
}
