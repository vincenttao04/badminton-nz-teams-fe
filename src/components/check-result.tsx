"use client";

import { CheckCircleIcon } from "@phosphor-icons/react";

import { FindingList } from "@/components/finding-list";
import type { components } from "@/lib/api/schema";
import { eventLabel } from "@/lib/events";

type ValidationResult = components["schemas"]["ValidationResult"];
type Location = components["schemas"]["Location"];

// A rules check: a clear pass, or each finding with how to fix it and where.
export function CheckResult({ result }: { result: ValidationResult }) {
  const findings = result.findings ?? [];
  if (findings.length === 0) {
    return (
      <div className="border-success/30 bg-success-subtle flex gap-3 border p-3">
        <CheckCircleIcon
          aria-hidden
          className="text-success mt-0.5 size-4 shrink-0"
        />
        <div className="space-y-1">
          <p className="text-sm font-medium">No issues found</p>
          <p className="text-muted-foreground text-sm">
            Every player is on the Approved Team List, in order, with no player
            twice in an Event.
          </p>
        </div>
      </div>
    );
  }
  return (
    <FindingList
      findings={findings.map((finding) => ({
        severity: finding.severity,
        message: finding.message,
        howToFix: finding.how_to_fix,
        location: describe(finding.location),
      }))}
    />
  );
}

// "Women's Singles, position 2"
function describe({ event, position }: Location) {
  if (!event) return null;
  return position
    ? `${eventLabel(event)}, position ${position}`
    : eventLabel(event);
}
