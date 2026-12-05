import type { components } from "@/lib/api/schema";

export type Event = components["schemas"]["Event"];
type TieFormat = Record<`${Event}_matches`, number>;

export const EVENTS: readonly { key: Event; label: string }[] = [
  { key: "mens_singles", label: "Men's Singles" },
  { key: "womens_singles", label: "Women's Singles" },
  { key: "mens_doubles", label: "Men's Doubles" },
  { key: "womens_doubles", label: "Women's Doubles" },
  { key: "mixed_doubles", label: "Mixed Doubles" },
];

// "Men's Singles" for "mens_singles".
export function eventLabel(event: Event) {
  return EVENTS.find(({ key }) => key === event)?.label ?? event;
}

// The number of matches in one tie.
export function matchesPerTie(tieFormat: TieFormat) {
  return EVENTS.reduce(
    (total, { key }) => total + tieFormat[`${key}_matches`],
    0,
  );
}
