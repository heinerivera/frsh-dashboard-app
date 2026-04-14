// SizePills — renders XS S M L XL XXL quantity pills
// Uses CSS variables for dark/light mode compatibility
interface Props {
  xs: number; s: number; m: number; l: number; xl: number; xxl: number;
  total?: number;
}

const SIZE_LABELS = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export default function SizePills({ xs, s, m, l, xl, xxl, total }: Props) {
  const vals = [xs, s, m, l, xl, xxl];
  const max = Math.max(...vals, 1);

  return (
    <div className="flex items-end gap-1">
      {SIZE_LABELS.map((label, i) => {
        const val = vals[i];
        const pct = Math.round((val / max) * 100);
        const alpha = val === 0 ? 0.15 : 0.35 + (pct / 100) * 0.65;
        return (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <span
              className="text-[9px] font-semibold"
              style={{ color: `rgba(200,57,43,${alpha})`, fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {val}
            </span>
            <div
              className="w-7 rounded-sm flex items-center justify-center text-[9px] font-bold"
              style={{
                height: `${Math.max(16, 16 + (pct / 100) * 16)}px`,
                background: val === 0 ? "var(--muted)" : `rgba(200,57,43,${alpha})`,
                color: val === 0 ? "var(--muted-foreground)" : "white",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
      {total !== undefined && (
        <div className="ml-2 flex flex-col items-center gap-0.5">
          <span className="text-[9px] font-bold" style={{ color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace" }}>{total}</span>
          <div className="w-10 h-8 rounded-sm flex items-center justify-center text-[9px] font-bold"
            style={{ background: "var(--frsh-red-light)", color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace" }}>
            TOT
          </div>
        </div>
      )}
    </div>
  );
}
