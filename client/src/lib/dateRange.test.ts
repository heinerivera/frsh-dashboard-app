import { describe, it, expect } from "vitest";
import {
  presets,
  stepRange,
  formatRange,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
} from "./dateRange";

// Pin `now` to a deterministic local instant so month/quarter math is
// reproducible regardless of the developer's timezone. The chosen anchor
// is a Wednesday in mid-April 2026 — past Q1, past the US DST transition,
// comfortable distance from month boundaries.
const NOW = new Date(2026, 3, 15, 10, 30, 0, 0); // 2026-04-15 10:30 local

describe("presets", () => {
  const p = presets(NOW);
  const byId = Object.fromEntries(p.map((x) => [x.id, x]));

  it("emits all ten quick ranges in stable order", () => {
    expect(p.map((x) => x.id)).toEqual([
      "today",
      "yesterday",
      "last-7",
      "last-30",
      "this-month",
      "last-month",
      "this-quarter",
      "last-quarter",
      "ytd",
      "all-time",
    ]);
  });

  it("today spans local midnight to 23:59:59.999 same day", () => {
    const { from, to } = byId.today.range;
    expect(from.getFullYear()).toBe(2026);
    expect(from.getMonth()).toBe(3);
    expect(from.getDate()).toBe(15);
    expect(from.getHours()).toBe(0);
    expect(to.getDate()).toBe(15);
    expect(to.getHours()).toBe(23);
    expect(to.getMinutes()).toBe(59);
  });

  it("yesterday is the full day before today", () => {
    const { from, to } = byId.yesterday.range;
    expect(from.getDate()).toBe(14);
    expect(to.getDate()).toBe(14);
    expect(to.getHours()).toBe(23);
  });

  it("last-7 spans 7 calendar days (today and the 6 before)", () => {
    const { from, to } = byId["last-7"].range;
    expect(from.getDate()).toBe(9);
    expect(to.getDate()).toBe(15);
  });

  it("last-30 spans 30 calendar days", () => {
    const { from } = byId["last-30"].range;
    // Apr 15 - 29 = Mar 17
    expect(from.getMonth()).toBe(2);
    expect(from.getDate()).toBe(17);
  });

  it("this-month starts on day 1 of the anchor's month", () => {
    const { from, to } = byId["this-month"].range;
    expect(from.getMonth()).toBe(3);
    expect(from.getDate()).toBe(1);
    expect(from.getHours()).toBe(0);
    // End clamps to now (end of today), not end of month — a "so far" view.
    expect(to.getDate()).toBe(15);
  });

  it("last-month covers the full previous calendar month", () => {
    const { from, to } = byId["last-month"].range;
    expect(from.getMonth()).toBe(2); // March
    expect(from.getDate()).toBe(1);
    expect(to.getMonth()).toBe(2);
    expect(to.getDate()).toBe(31); // March has 31 days
    expect(to.getHours()).toBe(23);
  });

  it("this-quarter starts at month 0/3/6/9 depending on quarter", () => {
    // April 2026 → Q2, starts April 1.
    const { from } = byId["this-quarter"].range;
    expect(from.getMonth()).toBe(3);
    expect(from.getDate()).toBe(1);

    // Sanity: January → Q1 starts Jan 1.
    const jan = new Date(2026, 0, 20);
    expect(startOfQuarter(jan).getMonth()).toBe(0);
    // November → Q4 starts Oct 1.
    const nov = new Date(2026, 10, 1);
    expect(startOfQuarter(nov).getMonth()).toBe(9);
  });

  it("last-quarter covers the full previous calendar quarter", () => {
    // Anchor is April 2026 (Q2) — previous quarter is Q1: Jan 1 – Mar 31.
    const { from, to } = byId["last-quarter"].range;
    expect(from.getFullYear()).toBe(2026);
    expect(from.getMonth()).toBe(0);
    expect(from.getDate()).toBe(1);
    expect(from.getHours()).toBe(0);
    expect(to.getFullYear()).toBe(2026);
    expect(to.getMonth()).toBe(2);
    expect(to.getDate()).toBe(31);
    expect(to.getHours()).toBe(23);
    expect(to.getMinutes()).toBe(59);
  });

  it("last-quarter crosses the year boundary in Q1", () => {
    // If now is in January (Q1), last-quarter is Q4 of the previous year.
    const q1 = presets(new Date(2026, 0, 15, 10, 0, 0));
    const { from, to } = q1.find((x) => x.id === "last-quarter")!.range;
    expect(from.getFullYear()).toBe(2025);
    expect(from.getMonth()).toBe(9); // October
    expect(from.getDate()).toBe(1);
    expect(to.getFullYear()).toBe(2025);
    expect(to.getMonth()).toBe(11); // December
    expect(to.getDate()).toBe(31);
  });

  it("ytd starts on Jan 1 of the anchor's year", () => {
    const { from } = byId.ytd.range;
    expect(from.getFullYear()).toBe(2026);
    expect(from.getMonth()).toBe(0);
    expect(from.getDate()).toBe(1);
  });

  it("all-time starts at the Unix epoch", () => {
    const { from } = byId["all-time"].range;
    expect(from.getTime()).toBe(0);
  });
});

describe("month-boundary helpers", () => {
  it("endOfMonth handles 31-day months", () => {
    expect(endOfMonth(new Date(2026, 0, 10)).getDate()).toBe(31);
  });
  it("endOfMonth handles 30-day months", () => {
    expect(endOfMonth(new Date(2026, 3, 10)).getDate()).toBe(30);
  });
  it("endOfMonth handles February non-leap", () => {
    expect(endOfMonth(new Date(2026, 1, 10)).getDate()).toBe(28);
  });
  it("endOfMonth handles February leap year", () => {
    expect(endOfMonth(new Date(2024, 1, 10)).getDate()).toBe(29);
  });
  it("startOfMonth on Jan 1 is idempotent", () => {
    const d = new Date(2026, 0, 1, 5, 30);
    expect(startOfMonth(d).getDate()).toBe(1);
    expect(startOfMonth(d).getHours()).toBe(0);
  });
});

describe("stepRange", () => {
  it("stepping forward lands contiguously 1ms after the old `to`", () => {
    const range = {
      from: new Date(2026, 3, 1, 0, 0, 0, 0),
      to: new Date(2026, 3, 30, 23, 59, 59, 999),
    };
    const next = stepRange(range, 1);
    expect(next.from.getTime() - range.to.getTime()).toBe(1);
  });

  it("stepping backward lands contiguously 1ms before the old `from`", () => {
    const range = {
      from: new Date(2026, 3, 1, 0, 0, 0, 0),
      to: new Date(2026, 3, 30, 23, 59, 59, 999),
    };
    const prev = stepRange(range, -1);
    expect(range.from.getTime() - prev.to.getTime()).toBe(1);
  });

  it("preserves duration across steps", () => {
    const range = {
      from: new Date(2026, 3, 1),
      to: new Date(2026, 3, 7),
    };
    const span = range.to.getTime() - range.from.getTime();
    const next = stepRange(range, 1);
    expect(next.to.getTime() - next.from.getTime()).toBe(span);
  });

  it("round-trips: forward then backward returns the original", () => {
    const range = {
      from: new Date(2026, 3, 1, 0, 0, 0, 0),
      to: new Date(2026, 3, 30, 23, 59, 59, 999),
    };
    const rt = stepRange(stepRange(range, 1), -1);
    expect(rt.from.getTime()).toBe(range.from.getTime());
    expect(rt.to.getTime()).toBe(range.to.getTime());
  });
});

describe("formatRange", () => {
  it("collapses same-day ranges to one date", () => {
    const d = new Date(2026, 3, 15);
    expect(formatRange({ from: d, to: d })).toMatch(/Apr 15, 2026/);
  });

  it("elides the year on the lower bound when both years match", () => {
    const s = formatRange({
      from: new Date(2026, 3, 1),
      to: new Date(2026, 3, 30),
    });
    // "Apr 1 – Apr 30, 2026" — the from side has no year
    expect(s).toMatch(/^Apr 1 – Apr 30, 2026$/);
  });

  it("shows both years when the range crosses a year boundary", () => {
    const s = formatRange({
      from: new Date(2025, 11, 15),
      to: new Date(2026, 0, 15),
    });
    expect(s).toContain("2025");
    expect(s).toContain("2026");
  });
});
