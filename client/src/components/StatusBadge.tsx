import type { OrderStatus, ProductLifecycle, InventoryHealth } from "@shared/schemas";

type BadgeProps =
  | { kind: "order"; status: OrderStatus; size?: "sm" | "md" }
  | { kind: "lifecycle"; status: ProductLifecycle; size?: "sm" | "md" }
  | { kind: "inventory"; status: InventoryHealth; size?: "sm" | "md" };

const ORDER_COLORS: Record<OrderStatus, { bg: string; text: string }> = {
  "Awaiting Shipment": { bg: "rgba(255,230,0,0.12)", text: "#FFE600" },
  "Ordered":           { bg: "rgba(0,212,255,0.12)", text: "#00D4FF" },
  "In Production":     { bg: "rgba(0,212,255,0.12)", text: "#00D4FF" },
  "In Transit":        { bg: "rgba(0,212,255,0.12)", text: "#00D4FF" },
  "Delivered":         { bg: "rgba(57,255,20,0.12)", text: "#39FF14" },
  "Pending":           { bg: "rgba(255,230,0,0.12)", text: "#FFE600" },
  "Cancelled":         { bg: "rgba(255,45,120,0.12)", text: "#FF2D78" },
};

const LIFECYCLE_COLORS: Record<ProductLifecycle, { bg: string; text: string }> = {
  "Active":       { bg: "rgba(57,255,20,0.12)",  text: "#39FF14" },
  "Pre-Launch":   { bg: "rgba(191,95,255,0.12)", text: "#BF5FFF" },
  "Discontinued": { bg: "rgba(240,244,255,0.08)", text: "rgba(240,244,255,0.4)" },
};

const INVENTORY_COLORS: Record<InventoryHealth, { bg: string; text: string }> = {
  "OK":           { bg: "rgba(57,255,20,0.12)",  text: "#39FF14" },
  "Reorder":      { bg: "rgba(255,107,26,0.15)", text: "#FF6B1A" },
  "Out of Stock": { bg: "rgba(255,45,120,0.15)", text: "#FF2D78" },
};

export default function StatusBadge(props: BadgeProps) {
  const { kind, status, size = "md" } = props;
  const colors =
    kind === "order"
      ? ORDER_COLORS[status as OrderStatus]
      : kind === "lifecycle"
      ? LIFECYCLE_COLORS[status as ProductLifecycle]
      : INVENTORY_COLORS[status as InventoryHealth];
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
