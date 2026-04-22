// Shared date-range query parsing for every data endpoint.
//
// Contract:
//   - `?from=ISO&to=ISO` — both ISO 8601 datetimes, or neither
//   - `to >= from`
//   - Neither date may be more than 24h in the future — catches client
//     clock-skew bugs before they silently produce empty result sets
//   - Default when both are omitted: last 30 days up to `now`
//
// Partial input (only one of from/to) is always rejected — it's a client
// bug, not a valid shorthand. The frontend FilterContext sends both or
// neither, so a partial here is never intentional.
//
// Timezone semantics are the caller's responsibility: this helper honors
// whatever instant the ISO string encodes. The frontend is responsible
// for converting a visible range like "April 2026" in the user's local
// timezone to the correct UTC-anchored boundaries.

import { z } from "zod";
import { badRequest } from "../lib/errors";

const DEFAULT_RANGE_DAYS = 30;
const FUTURE_SKEW_MS = 24 * 60 * 60 * 1000;

const rangeSchema = z.object({
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
});

export interface DateRange {
  from: Date;
  to: Date;
}

export function parseDateRange(
  query: unknown,
  now: Date = new Date(),
): DateRange {
  const parsed = rangeSchema.safeParse(query);
  if (!parsed.success) {
    throw badRequest(
      "Invalid `from`/`to` query params — both must be ISO 8601 datetimes.",
    );
  }
  const { from, to } = parsed.data;

  if ((from && !to) || (!from && to)) {
    throw badRequest(
      "`from` and `to` must be supplied together (or both omitted for the default last-30-day range).",
    );
  }

  if (!from && !to) {
    const start = new Date(
      now.getTime() - DEFAULT_RANGE_DAYS * 24 * 60 * 60 * 1000,
    );
    return { from: start, to: now };
  }

  const fromDate = new Date(from!);
  const toDate = new Date(to!);

  if (toDate.getTime() < fromDate.getTime()) {
    throw badRequest("`to` must be on or after `from`.");
  }

  const maxAllowed = now.getTime() + FUTURE_SKEW_MS;
  if (
    fromDate.getTime() > maxAllowed ||
    toDate.getTime() > maxAllowed
  ) {
    throw badRequest(
      "`from`/`to` cannot be more than 24 hours in the future (check client clock).",
    );
  }

  return { from: fromDate, to: toDate };
}
