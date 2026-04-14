// SizePills — renders XS S M L XL XXL quantity pills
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
        const opacity = val === 0 ? 0.2 : 0.4 + (pct / 100) * 0.6;
        return (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <span
              className="text-[9px] font-semibold"
              style={{ color: `rgba(14,77,77,${opacity})`, fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {val}
            </span>
            <div
              className="w-7 rounded-sm flex items-center justify-center text-[9px] font-bold"
              style={{
                height: `${Math.max(16, 16 + (pct / 100) * 16)}px`,
                background: val === 0 ? "#F4F3F0" : `rgba(14,77,77,${opacity})`,
                color: val === 0 ? "#9CA3AF" : "white",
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
          <span className="text-[9px] font-bold text-[#E8533A]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{total}</span>
          <div className="w-10 h-8 rounded-sm bg-[#FEF0ED] flex items-center justify-center text-[9px] font-bold text-[#E8533A]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            TOT
          </div>
        </div>
      )}
    </div>
  );
}
