// Pure date-range arithmetic for the DateRangePicker. Kept separate from
// the component so the tricky bits (month/quarter boundaries, stepper
// arithmetic) can be unit-tested without touching React.
//
// All boundaries are computed in the caller's LOCAL timezone — users
// picking "April 1" mean "April 1 in my timezone, starting at midnight
// local", not UTC midnight. The backend accepts the resulting instant
// verbatim, so the ISO string we serialize carries the local offset.

export interface DateRange {
  from: Date;
  to: Date;
}

export type PresetId =
  | "today"
  | "yesterday"
  | "last-7"
  | "last-30"
  | "this-month"
  | "last-month"
  | "this-quarter"
  | "last-quarter"
  | "ytd"
  | "all-time";

export interface Preset {
  id: PresetId;
  label: string;
  range: DateRange;
}

// ─── Primitives ────────────────────────────────────────────────────────────

export function startOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

export function endOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(23, 59, 59, 999);
  return r;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function startOfMonth(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), 1);
  r.setHours(0, 0, 0, 0);
  return r;
}

export function endOfMonth(d: Date): Date {
  // Day 0 of the next month == last day of this month.
  const r = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  r.setHours(23, 59, 59, 999);
  return r;
}

export function startOfQuarter(d: Date): Date {
  const q = Math.floor(d.getMonth() / 3);
  return startOfMonth(new Date(d.getFullYear(), q * 3, 1));
}

export function endOfQuarter(d: Date): Date {
  const q = Math.floor(d.getMonth() / 3);
  // Last day of the quarter's third month — day 0 of the next month.
  const r = new Date(d.getFullYear(), q * 3 + 3, 0);
  r.setHours(23, 59, 59, 999);
  return r;
}

export function startOfYear(d: Date): Date {
  const r = new Date(d.getFullYear(), 0, 1);
  r.setHours(0, 0, 0, 0);
  return r;
}

// ─── Quick-range presets ───────────────────────────────────────────────────

export function presets(now: Date = new Date()): Preset[] {
  const today = startOfDay(now);
  const todayEnd = endOfDay(now);
  const yd = addDays(today, -1);
  const prevMonthAnchor = addDays(startOfMonth(now), -1);
  // Any date in the previous calendar quarter — one day before the start
  // of the current quarter is always inside the previous one.
  const prevQuarterAnchor = addDays(startOfQuarter(now), -1);
  return [
    { id: "today", label: "Today", range: { from: today, to: todayEnd } },
    {
      id: "yesterday",
      label: "Yesterday",
      range: { from: yd, to: endOfDay(yd) },
    },
    {
      id: "last-7",
      label: "Last 7 days",
      range: { from: addDays(today, -6), to: todayEnd },
    },
    {
      id: "last-30",
      label: "Last 30 days",
      range: { from: addDays(today, -29), to: todayEnd },
    },
    {
      id: "this-month",
      label: "This month",
      range: { from: startOfMonth(now), to: todayEnd },
    },
    {
      id: "last-month",
      label: "Last month",
      range: {
        from: startOfMonth(prevMonthAnchor),
        to: endOfMonth(prevMonthAnchor),
      },
    },
    {
      id: "this-quarter",
      label: "This quarter",
      range: { from: startOfQuarter(now), to: todayEnd },
    },
    {
      id: "last-quarter",
      label: "Last quarter",
      range: {
        from: startOfQuarter(prevQuarterAnchor),
        to: endOfQuarter(prevQuarterAnchor),
      },
    },
    { id: "ytd", label: "YTD", range: { from: startOfYear(now), to: todayEnd } },
    {
      id: "all-time",
      label: "All time",
      range: { from: new Date(0), to: todayEnd },
    },
  ];
}

// ─── Stepper ───────────────────────────────────────────────────────────────

// Move the range one step in `dir` (-1 back, +1 forward), preserving its
// current duration. Ranges step contiguously with no overlap: the new
// range starts exactly 1ms after the old one ends (or vice versa).
export function stepRange(range: DateRange, dir: -1 | 1): DateRange {
  const span = range.to.getTime() - range.from.getTime();
  if (dir === 1) {
    const from = new Date(range.to.getTime() + 1);
    return { from, to: new Date(from.getTime() + span) };
  }
  const to = new Date(range.from.getTime() - 1);
  return { from: new Date(to.getTime() - span), to };
}

// ─── Display formatting ────────────────────────────────────────────────────

export function formatRange(range: DateRange): string {
  const { from, to } = range;
  const sameYear = from.getFullYear() === to.getFullYear();
  const sameDay =
    sameYear &&
    from.getMonth() === to.getMonth() &&
    from.getDate() === to.getDate();

  const fmt = (d: Date, y: boolean) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(y ? { year: "numeric" as const } : {}),
    });

  if (sameDay) return fmt(from, true);
  if (sameYear) return `${fmt(from, false)} – ${fmt(to, true)}`;
  return `${fmt(from, true)} – ${fmt(to, true)}`;
}
