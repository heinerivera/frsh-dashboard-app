// App-wide filter state. Backed by URL query params (?from=ISO&to=ISO) so
// every page is bookmarkable, shareable, and the back/forward buttons
// restore the user's previous filter. Persistence lives here, not in the
// DateRangePicker, so the picker stays reusable for future non-URL contexts.
//
// Season + collection slots are reserved in the shape with no-op setters —
// when Part 3 (SeasonCollectionPicker) lands against a real Shopify store,
// the behavior plugs in without touching the context's consumers.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { presets, type DateRange } from "@/lib/dateRange";

export interface FilterState {
  from: Date;
  to: Date;
  season: string | null;
  collection: string | null;
}

export interface FilterContextValue extends FilterState {
  setRange: (range: DateRange) => void;
  setSeason: (season: string | null) => void;
  setCollection: (collection: string | null) => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

function defaultRange(): DateRange {
  return presets().find((p) => p.id === "last-30")!.range;
}

function parseURLRange(): DateRange | null {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search);
  const fromStr = p.get("from");
  const toStr = p.get("to");
  if (!fromStr || !toStr) return null;
  const from = new Date(fromStr);
  const to = new Date(toStr);
  if (isNaN(from.getTime()) || isNaN(to.getTime())) return null;
  if (to.getTime() < from.getTime()) return null;
  return { from, to };
}

function writeURLRange(from: Date, to: Date) {
  const p = new URLSearchParams(window.location.search);
  p.set("from", from.toISOString());
  p.set("to", to.toISOString());
  const url = `${window.location.pathname}?${p.toString()}${window.location.hash}`;
  window.history.replaceState(null, "", url);
}

export function FilterProvider({ children }: { children: ReactNode }) {
  const [range, setRangeState] = useState<DateRange>(
    () => parseURLRange() ?? defaultRange(),
  );

  // Mirror state into the URL on every change. On first mount this also
  // fills in the default range so the URL is always a complete snapshot
  // of the current filter — copy-paste gives someone the same view.
  useEffect(() => {
    writeURLRange(range.from, range.to);
  }, [range.from, range.to]);

  // Back/forward navigation updates the URL but doesn't remount the tree;
  // popstate is the signal to re-read the URL into state.
  useEffect(() => {
    const onPop = () => {
      const urlRange = parseURLRange();
      if (urlRange) setRangeState(urlRange);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const setRange = useCallback((r: DateRange) => setRangeState(r), []);

  const value: FilterContextValue = {
    from: range.from,
    to: range.to,
    season: null,
    collection: null,
    setRange,
    setSeason: () => {},
    setCollection: () => {},
  };

  return (
    <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
  );
}

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error("useFilters() must be used within <FilterProvider>");
  }
  return ctx;
}
