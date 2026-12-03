// Use the venue's timezone, regardless of the device's timezone.
const ZONE = "Pacific/Auckland";

// Use short month names, e.g. "Sep" instead of "Sept".
const dateParts = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: ZONE,
});

// Format a date, e.g. "13 Nov 2026".
export function formatDate(value: string | number) {
  const parts = dateParts.formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value;
  return `${part("day")} ${part("month")} ${part("year")}`;
}

// Format a tournament date range. Subtract 1 ms to get the final day.
export function formatDateRange(startsAt: string, endsAt: string) {
  return `${formatDate(startsAt)} to ${formatDate(Date.parse(endsAt) - 1)}`;
}

// Convert an NZ date or date-time input to an ISO timestamp.
export function fromNzInput(value: string) {
  const asUtc = Date.parse(
    value.length === 10 ? `${value}T00:00Z` : `${value}Z`,
  );
  // Recalculate the offset in case the conversion crosses a DST change.
  const guess = asUtc - offsetMinutes(asUtc) * 60_000;
  return new Date(asUtc - offsetMinutes(guess) * 60_000).toISOString();
}

// Get the instant after the specified NZ calendar day.
export function endOfNzDay(date: string) {
  const nextDay = new Date(Date.parse(`${date}T00:00Z`) + 86_400_000);
  return fromNzInput(nextDay.toISOString().slice(0, 10));
}

// Get the zone's UTC offset in minutes (780 in summer, 720 in winter).
function offsetMinutes(at: number) {
  const name = new Intl.DateTimeFormat("en-NZ", {
    timeZone: ZONE,
    timeZoneName: "longOffset",
  })
    .formatToParts(at)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name ?? "");
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}