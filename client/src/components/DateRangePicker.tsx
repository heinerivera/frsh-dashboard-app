// Presentational range picker — controlled via { value, onChange }.
// Knows nothing about URL state or persistence; that's the caller's job
// (FilterContext, step 4). Keeps the component re-usable for future
// non-URL contexts (e.g., an in-page drilldown dialog).

import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import type { DateRange as DayPickerRange } from "react-day-picker";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  presets,
  stepRange,
  formatRange,
  type DateRange,
} from "@/lib/dateRange";

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

type Draft = { from: Date | undefined; to: Date | undefined };

function toISODate(d: Date): string {
  // YYYY-MM-DD in LOCAL time so <input type="date"> round-trips correctly.
  // toISOString() would shift by the UTC offset and show the wrong day
  // for users east of UTC.
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromISODate(s: string, isEnd: boolean): Date | undefined {
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  const date = new Date(y, m - 1, d);
  if (isEnd) date.setHours(23, 59, 59, 999);
  else date.setHours(0, 0, 0, 0);
  return date;
}

const FUTURE_LIMIT_MS = 24 * 60 * 60 * 1000;

export function DateRangePicker({ value, onChange, className }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    from: value.from,
    to: value.to,
  });

  // Reset the draft every time the popover opens so cancelling a partial
  // selection just reverts — user's committed range is the source of truth.
  const handleOpenChange = (next: boolean) => {
    if (next) setDraft({ from: value.from, to: value.to });
    setOpen(next);
  };

  const applyCustom = () => {
    if (draft.from && draft.to) {
      onChange({ from: draft.from, to: draft.to });
      setOpen(false);
    }
  };

  const applyEnabled = !!draft.from && !!draft.to;

  // Disable ▶ once stepping would push `to` past the backend's 24h-future
  // skew guard — the resulting request would 400. ◀ has no lower bound.
  const nextRange = stepRange(value, 1);
  const canStepForward =
    nextRange.to.getTime() <= Date.now() + FUTURE_LIMIT_MS;

  // Calendar default-month: avoid showing 1970 when "All time" is the
  // current range (from = epoch). Anchor on `to` which is always recent.
  const calendarAnchor = draft.from && draft.from.getFullYear() > 2000
    ? draft.from
    : value.to;

  const dayPickerSelected: DayPickerRange | undefined =
    draft.from || draft.to
      ? { from: draft.from, to: draft.to }
      : undefined;

  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous range"
        onClick={() => onChange(stepRange(value, -1))}
      >
        <ChevronLeft className="size-4" />
      </Button>

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <CalendarDays className="size-4" />
            <span>{formatRange(value)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <div className="flex">
            <div className="flex flex-col gap-0.5 border-r p-2 min-w-[140px]">
              {presets().map((p) => (
                <Button
                  key={p.id}
                  variant="ghost"
                  size="sm"
                  className="justify-start font-normal"
                  onClick={() => {
                    onChange(p.range);
                    setOpen(false);
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>
            <div className="flex flex-col gap-3 p-3">
              <Calendar
                mode="range"
                selected={dayPickerSelected}
                onSelect={(r) =>
                  setDraft({ from: r?.from, to: r?.to })
                }
                defaultMonth={calendarAnchor}
                numberOfMonths={2}
              />
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={draft.from ? toISODate(draft.from) : ""}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      from: fromISODate(e.target.value, false),
                    }))
                  }
                  className="h-8 px-2 rounded-md border bg-background text-sm"
                  aria-label="From date"
                />
                <span className="text-muted-foreground text-sm">–</span>
                <input
                  type="date"
                  value={draft.to ? toISODate(draft.to) : ""}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      to: fromISODate(e.target.value, true),
                    }))
                  }
                  className="h-8 px-2 rounded-md border bg-background text-sm"
                  aria-label="To date"
                />
                <Button
                  size="sm"
                  disabled={!applyEnabled}
                  onClick={applyCustom}
                  className="ml-auto"
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next range"
        disabled={!canStepForward}
        onClick={() => onChange(nextRange)}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
