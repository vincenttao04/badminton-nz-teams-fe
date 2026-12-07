// Use the venue's timezone, regardless of the device's timezone.
const ZONE = "Pacific/Auckland";

// Use short month names, e.g. "Sep" instead of "Sept", "PM" instead of "P.M.".
const displayParts = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: ZONE,
});

// Format a time with seconds for "last updated" timestamps.
const clockParts = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  timeZone: ZONE,
});

// The 24-hour parts a date and time input uses.
const inputParts = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ZONE,
});

function partsOf(format: Intl.DateTimeFormat, value: string | number) {
  const parts = format.formatToParts(new Date(value));
  return (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
}

// Format a date, e.g. "13 Nov 2026".
export function formatDate(value: string | number) {
  const part = partsOf(displayParts, value);
  return `${part("day")} ${part("month")} ${part("year")}`;
}

// Format a time, e.g. "2:30 PM".
export function formatTime(value: string | number) {
  const part = partsOf(displayParts, value);
  return `${part("hour")}:${part("minute")} ${part("dayPeriod")}`;
}

// Format a time to the second, e.g. "2:30:05 PM".
export function formatClock(value: string | number) {
  const part = partsOf(clockParts, value);
  return `${part("hour")}:${part("minute")}:${part("second")} ${part("dayPeriod")}`;
}

// Format a date and time, e.g. "13 Nov 2026, 2:30 PM".
export function formatDateTime(value: string | number) {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

// Format a duration, e.g. "1 h 30 min" or "45 min".
export function formatDuration(ms: number) {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ""}`;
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

// An instant as a date and time input value in NZ time, "2026-11-13T14:30".
export function toNzInput(value: string | number) {
  const part = partsOf(inputParts, value);
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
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
