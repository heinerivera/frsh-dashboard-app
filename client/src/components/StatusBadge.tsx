// Shared status badge component
import { statusColors } from "@/lib/data";

interface Props {
  status: string;
  size?: "sm" | "md";
}

export default function StatusBadge({ status, size = "md" }: Props) {
  const colors = statusColors[status] || { bg: "#F3F4F6", text: "#374151" };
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
