// StatusBadge — theme-aware status indicator
interface Props {
  status: string;
  size?: "sm" | "md";
}

// Light mode colors
const STATUS_LIGHT: Record<string, { bg: string; text: string }> = {
  "✓ Delivered":     { bg: "#D4EDDA", text: "#1A4D2A" },
  "↻ In Transit":    { bg: "#D6E4F0", text: "#1A3A5A" },
  "⚙ Production":   { bg: "#F5E6C8", text: "#5A3A0A" },
  "✓ OK":            { bg: "#D4EDDA", text: "#1A4D2A" },
  "⚠ REORDER":      { bg: "#F5E6C8", text: "#5A3A0A" },
  "OUT OF STOCK":    { bg: "#F5D5D0", text: "#6B1A14" },
  "Active":          { bg: "#E8E4DC", text: "#3A2E20" },
  "Pre-Launch":      { bg: "#EAE0F0", text: "#3A2050" },
  "—":               { bg: "#EEEBE5", text: "#6B6560" },
};

// Dark mode colors
const STATUS_DARK: Record<string, { bg: string; text: string }> = {
  "✓ Delivered":     { bg: "#1A3A1A", text: "#6DBF6D" },
  "↻ In Transit":    { bg: "#1A2A3A", text: "#6D9ABF" },
  "⚙ Production":   { bg: "#2E2010", text: "#BF9A4D" },
  "✓ OK":            { bg: "#1A3A1A", text: "#6DBF6D" },
  "⚠ REORDER":      { bg: "#2E2010", text: "#BF9A4D" },
  "OUT OF STOCK":    { bg: "#2E1A18", text: "#E04535" },
  "Active":          { bg: "#2A2520", text: "#C8B8A8" },
  "Pre-Launch":      { bg: "#201A2E", text: "#A890C8" },
  "—":               { bg: "#1E1B18", text: "#6B6560" },
};

export default function StatusBadge({ status, size = "md" }: Props) {
  // Detect dark mode from document class
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const map = isDark ? STATUS_DARK : STATUS_LIGHT;
  const colors = map[status] || (isDark ? { bg: "#1E1B18", text: "#A09890" } : { bg: "#EEEBE5", text: "#6B6560" });
  const sizeClass = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  return (
    <span
      className={`inline-flex items-center rounded-sm font-medium ${sizeClass}`}
      style={{ background: colors.bg, color: colors.text, fontFamily: "'Inter', sans-serif" }}
    >
      {status}
    </span>
  );
}
