export const FRSH_LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-logo_e0be0889.webp";

export const NEON = {
  blue: "#00D4FF",
  green: "#39FF14",
  pink: "#FF2D78",
  yellow: "#FFE600",
  purple: "#BF5FFF",
  orange: "#FF6B1A",
  white: "#F0F4FF",
} as const;

export const categoryColors: Record<string, string> = {
  Tops: NEON.blue,
  Outerwear: NEON.purple,
  Knitwear: NEON.green,
};

export const APP_SETTINGS = {
  reorderAlertPct: 0.3,
  orderNumbers: [2120, 2121],
  season: "2026 — SS26 / FW26",
} as const;

// Current-user display for the sidebar. When auth lands in Prompt 2 this
// will come from the session; until then it's configurable via env.
export const CURRENT_USER = {
  name: import.meta.env.VITE_USER_NAME || "Heine",
  role: import.meta.env.VITE_USER_ROLE || "CFO · FRSH Co.",
  initial: (import.meta.env.VITE_USER_NAME || "Heine").slice(0, 1).toUpperCase(),
} as const;
