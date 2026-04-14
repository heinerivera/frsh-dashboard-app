// SizePills — Midnight Neon Theme
import { NEON } from "@/lib/data";

interface Props {
  xs: number; s: number; m: number; l: number; xl: number; xxl: number;
  total?: number;
  size?: "sm" | "md";
}

const SIZE_LABELS = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const SIZE_NEON = [NEON.blue, NEON.green, NEON.purple, NEON.yellow, NEON.pink, NEON.orange];

export default function SizePills({ xs, s, m, l, xl, xxl, total, size = "md" }: Props) {
  const vals = [xs, s, m, l, xl, xxl];
  const max = Math.max(...vals, 1);

  return (
    <div className="flex items-end gap-1">
      {SIZE_LABELS.map((label, i) => {
        const val = vals[i];
        const pct = Math.round((val / max) * 100);
        const color = SIZE_NEON[i];
        const barH = Math.max(14, 14 + (pct / 100) * 14);
        return (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <span className="text-[9px] font-semibold" style={{
              color: val === 0 ? "rgba(240,244,255,0.2)" : color,
              fontFamily: "'IBM Plex Mono', monospace",
            }}>
              {val}
            </span>
            <div
              className="w-6 rounded flex items-center justify-center text-[8px] font-bold"
              style={{
                height: `${barH}px`,
                background: val === 0 ? "rgba(255,255,255,0.04)" : `${color}22`,
                color: val === 0 ? "rgba(240,244,255,0.2)" : color,
                border: `1px solid ${val === 0 ? "rgba(255,255,255,0.06)" : color + "40"}`,
                fontFamily: "'IBM Plex Mono', monospace",
                boxShadow: val > 0 ? `0 0 4px ${color}30` : "none",
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
      {total !== undefined && (
        <div className="ml-1 flex flex-col items-center gap-0.5">
          <span className="text-[9px] font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{total}</span>
          <div className="w-8 h-7 rounded flex items-center justify-center text-[8px] font-bold"
            style={{ background: "rgba(0,212,255,0.1)", color: NEON.blue, border: "1px solid rgba(0,212,255,0.25)", fontFamily: "'IBM Plex Mono', monospace" }}>
            TOT
          </div>
        </div>
      )}
    </div>
  );
}
