// StatusBadge — brand logo palette (periwinkle + blush)
interface Props {
  status: string;
  size?: "sm" | "md";
}

const STATUS_LIGHT: Record<string, { bg: string; text: string }> = {
  "✓ Delivered":  { bg: "#DDE5F5", text: "#3A4A7A" },
  "↻ In Transit": { bg: "#EEF0F8", text: "#5A6898" },
  "⚙ Production": { bg: "#F5EDE8", text: "#7A5A48" },
  "✓ OK":         { bg: "#DDE5F5", text: "#3A4A7A" },
  "⚠ REORDER":   { bg: "#F5EDE8", text: "#7A5A48" },
  "OUT OF STOCK": { bg: "#F5E0E0", text: "#7A3A3A" },
  "Active":       { bg: "#EEF0F8", text: "#5A6898" },
  "Pre-Launch":   { bg: "#F5EDE8", text: "#7A5A48" },
  "—":            { bg: "#F0EBE8", text: "#9A9098" },
};

const STATUS_DARK: Record<string, { bg: string; text: string }> = {
  "✓ Delivered":  { bg: "#1E2A4A", text: "#A8B4D4" },
  "↻ In Transit": { bg: "#1A2038", text: "#8A96BC" },
  "⚙ Production": { bg: "#2A1E18", text: "#C9B5A8" },
  "✓ OK":         { bg: "#1E2A4A", text: "#A8B4D4" },
  "⚠ REORDER":   { bg: "#2A1E18", text: "#C9B5A8" },
  "OUT OF STOCK": { bg: "#2A1818", text: "#D48A8A" },
  "Active":       { bg: "#1A2038", text: "#8A96BC" },
  "Pre-Launch":   { bg: "#2A1E18", text: "#C9B5A8" },
  "—":            { bg: "#1E2340", text: "#6A7090" },
};

export default function StatusBadge({ status, size = "md" }: Props) {
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const map = isDark ? STATUS_DARK : STATUS_LIGHT;
  const colors = map[status] || (isDark ? { bg: "#1E2340", text: "#8A90B0" } : { bg: "#EEF0F8", text: "#7A7F9A" });
  const sizeClass = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  return (
    <span
      className={`inline-flex items-center rounded font-medium ${sizeClass}`}
      style={{ background: colors.bg, color: colors.text, fontFamily: "'Inter', sans-serif" }}
    >
      {status}
    </span>
  );
}
