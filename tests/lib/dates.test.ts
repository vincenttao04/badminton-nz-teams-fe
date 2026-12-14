import { describe, expect, it } from "vitest";

import {
  endOfNzDay,
  formatClock,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDuration,
  formatTime,
  fromNzInput,
  toNzInput,
} from "@/lib/dates";

// NZ is UTC+13 in summer (NZDT) and UTC+12 in winter (NZST). In 2026 summer
// time starts at 2 AM on 27 Sep, which is 14:00 UTC on 26 Sep.

describe("formatting", () => {
  it("shows an instant in NZ time, whatever the device's zone", () => {
    expect(formatDateTime("2026-11-13T01:30:00Z")).toBe("13 Nov 2026, 2:30 PM");
    // Late on the 13th in UTC is already the 14th in NZ.
    expect(formatDate("2026-11-13T12:00:00Z")).toBe("14 Nov 2026");
    expect(formatTime("2026-11-13T12:00:00Z")).toBe("1:00 AM");
  });

  it("uses short month names", () => {
    expect(formatDate("2026-09-01T00:00:00Z")).toBe("1 Sep 2026");
  });

  it("shows a tournament's last day, not the instant after it", () => {
    // 13 Nov 00:00 NZDT to 15 Nov 00:00 NZDT (exclusive).
    expect(
      formatDateRange("2026-11-12T11:00:00Z", "2026-11-14T11:00:00Z"),
    ).toBe("13 Nov 2026 to 14 Nov 2026");
  });

  it("formats durations in hours and minutes", () => {
    expect(formatDuration(45 * 60_000)).toBe("45 min");
    expect(formatDuration(90 * 60_000)).toBe("1 h 30 min");
    expect(formatDuration(120 * 60_000)).toBe("2 h");
    expect(formatDuration(-5_000)).toBe("0 min");
  });

  it("shows a time to the second for last updated times", () => {
    expect(formatClock("2026-11-13T01:30:05Z")).toBe("2:30:05 PM");
  });
});

describe("fromNzInput", () => {
  it("reads a date and time as NZ time", () => {
    expect(fromNzInput("2026-11-13T14:30")).toBe("2026-11-13T01:30:00.000Z");
    expect(fromNzInput("2026-07-01T09:00")).toBe("2026-06-30T21:00:00.000Z");
  });

  it("reads a date alone as NZ midnight", () => {
    expect(fromNzInput("2026-11-13")).toBe("2026-11-12T11:00:00.000Z");
  });

  it("uses the offset in force at that time on the day summer time starts", () => {
    // Midnight is still winter time; 9 AM is already summer time.
    expect(fromNzInput("2026-09-27")).toBe("2026-09-26T12:00:00.000Z");
    expect(fromNzInput("2026-09-27T09:00")).toBe("2026-09-26T20:00:00.000Z");
  });

  it("uses the offset in force at that time on the day summer time ends", () => {
    // Midnight is still summer time; 9 AM is already winter time.
    expect(fromNzInput("2027-04-04")).toBe("2027-04-03T11:00:00.000Z");
    expect(fromNzInput("2027-04-04T09:00")).toBe("2027-04-03T21:00:00.000Z");
  });

  it("round trips with toNzInput", () => {
    expect(toNzInput(fromNzInput("2026-11-13T14:30"))).toBe("2026-11-13T14:30");
    expect(toNzInput("2026-11-12T11:00:00Z")).toBe("2026-11-13T00:00");
  });
});

describe("endOfNzDay", () => {
  it("is the NZ midnight after the day", () => {
    expect(endOfNzDay("2026-11-14")).toBe("2026-11-14T11:00:00.000Z");
  });

  it("is still winter midnight the night before summer time starts", () => {
    expect(endOfNzDay("2026-09-26")).toBe("2026-09-26T12:00:00.000Z");
  });

  it("is still summer midnight the night before summer time ends", () => {
    expect(endOfNzDay("2027-04-03")).toBe("2027-04-03T11:00:00.000Z");
  });
});
