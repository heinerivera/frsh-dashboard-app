import { describe, it, expect } from "vitest";
import { parseDateRange } from "./_dateRange";
import { ApiError } from "../lib/errors";

// All tests pin `now` to a fixed UTC instant so skew/default math is
// deterministic regardless of where the suite runs.
const NOW = new Date("2026-04-22T12:00:00.000Z");

describe("parseDateRange", () => {
  it("defaults to the last 30 days when both params are absent", () => {
    const { from, to } = parseDateRange({}, NOW);
    expect(to.toISOString()).toBe("2026-04-22T12:00:00.000Z");
    expect(from.toISOString()).toBe("2026-03-23T12:00:00.000Z");
  });

  it("accepts a valid explicit range in Z form", () => {
    const { from, to } = parseDateRange(
      { from: "2026-03-01T00:00:00.000Z", to: "2026-03-31T23:59:59.999Z" },
      NOW,
    );
    expect(from.toISOString()).toBe("2026-03-01T00:00:00.000Z");
    expect(to.toISOString()).toBe("2026-03-31T23:59:59.999Z");
  });

  it("accepts ISO strings with a numeric UTC offset", () => {
    // Atlantic/Puerto Rico is UTC-04:00; 2026-03-01 midnight local → 04:00Z.
    const { from, to } = parseDateRange(
      { from: "2026-03-01T00:00:00-04:00", to: "2026-03-31T23:59:59-04:00" },
      NOW,
    );
    expect(from.toISOString()).toBe("2026-03-01T04:00:00.000Z");
    expect(to.toISOString()).toBe("2026-04-01T03:59:59.000Z");
  });

  it("rejects `from` alone as a partial range", () => {
    expect(() =>
      parseDateRange({ from: "2026-04-01T00:00:00.000Z" }, NOW),
    ).toThrow(ApiError);
  });

  it("rejects `to` alone as a partial range", () => {
    expect(() =>
      parseDateRange({ to: "2026-04-30T00:00:00.000Z" }, NOW),
    ).toThrow(ApiError);
  });

  it("rejects `to` earlier than `from`", () => {
    expect(() =>
      parseDateRange(
        { from: "2026-04-30T00:00:00.000Z", to: "2026-04-01T00:00:00.000Z" },
        NOW,
      ),
    ).toThrow(/on or after/);
  });

  it("accepts `to` exactly equal to `from` (zero-width range)", () => {
    const t = "2026-04-15T12:00:00.000Z";
    const { from, to } = parseDateRange({ from: t, to: t }, NOW);
    expect(from.getTime()).toBe(to.getTime());
  });

  it("rejects malformed ISO", () => {
    expect(() =>
      parseDateRange({ from: "2026-04-01", to: "2026-04-30" }, NOW),
    ).toThrow(/ISO 8601/);
  });

  it("rejects dates more than 24h in the future", () => {
    // NOW + 24h + 1ms — just past the skew window.
    const future = new Date(NOW.getTime() + 24 * 60 * 60 * 1000 + 1).toISOString();
    expect(() =>
      parseDateRange({ from: "2026-04-01T00:00:00.000Z", to: future }, NOW),
    ).toThrow(/24 hours in the future/);
  });

  it("accepts a date exactly 24h in the future (on the skew boundary)", () => {
    const edge = new Date(NOW.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const { to } = parseDateRange(
      { from: "2026-04-01T00:00:00.000Z", to: edge },
      NOW,
    );
    expect(to.toISOString()).toBe(edge);
  });

  it("handles a range that crosses a month boundary with DST in-between", () => {
    // US DST springs forward 2026-03-08 at 02:00 local. The helper is
    // UTC-only so DST is not its concern — we just confirm that ISO strings
    // either side of the transition parse without surprise.
    const { from, to } = parseDateRange(
      { from: "2026-03-01T00:00:00.000Z", to: "2026-03-31T23:59:59.999Z" },
      NOW,
    );
    expect(to.getTime() - from.getTime()).toBe(
      31 * 24 * 60 * 60 * 1000 - 1, // 31 days minus 1ms (23:59:59.999 end)
    );
  });

  it("ignores unknown query keys alongside from/to", () => {
    const { from, to } = parseDateRange(
      {
        from: "2026-03-01T00:00:00.000Z",
        to: "2026-03-31T00:00:00.000Z",
        source: "shopify",
        limit: "50",
      },
      NOW,
    );
    expect(from.toISOString()).toBe("2026-03-01T00:00:00.000Z");
    expect(to.toISOString()).toBe("2026-03-31T00:00:00.000Z");
  });
});
