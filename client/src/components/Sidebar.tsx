// FRSH CO Sidebar — FRSH Tienda Madrid design
// Dark warm charcoal sidebar, FRSH Red accent, walnut bronze secondary
// Includes dark/light mode toggle

import { useState } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  Grid3X3,
  Warehouse,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/catalog", label: "Product Catalog", icon: Package },
  { path: "/sizes", label: "Size Matrix", icon: Grid3X3 },
  { path: "/inventory", label: "Inventory", icon: Warehouse },
  { path: "/orders", label: "Purchase Orders", icon: ShoppingCart },
  { path: "/analytics", label: "Analytics", icon: TrendingUp },
];

export default function Sidebar() {
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className="relative flex flex-col h-screen transition-all duration-300 ease-in-out flex-shrink-0"
      style={{
        width: collapsed ? "68px" : "228px",
        background: "var(--sidebar)",
      }}
    >
      {/* Subtle grain texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: "128px 128px",
        }}
      />

      {/* Content */}
      <div className="relative flex flex-col h-full z-10">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <div
            className="w-9 h-9 rounded-sm flex items-center justify-center flex-shrink-0 font-bold text-sm text-white"
            style={{ background: "var(--frsh-red)", fontFamily: "'Space Grotesk', sans-serif" }}
          >
            F
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div
                className="font-bold text-base leading-tight"
                style={{ color: "var(--sidebar-foreground)", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                FRSH CO
              </div>
              <div
                className="text-xs leading-tight opacity-40"
                style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}
              >
                ORDER 2121
              </div>
            </div>
          )}
        </div>

        {/* Season badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 mb-1 px-3 py-1.5 rounded-sm border border-white/10" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div
              className="text-[10px] uppercase tracking-widest opacity-40"
              style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}
            >
              Season
            </div>
            <div
              className="text-xs font-semibold mt-0.5"
              style={{ color: "var(--sidebar-foreground)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              SS26 / FW26
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location === path;
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-all duration-150 text-left"
                style={{
                  background: isActive ? "rgba(200,57,43,0.18)" : "transparent",
                  color: isActive ? "var(--frsh-red)" : "rgba(240,237,232,0.55)",
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                    (e.currentTarget as HTMLElement).style.color = "var(--sidebar-foreground)";
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "rgba(240,237,232,0.55)";
                  }
                }}
                title={collapsed ? label : undefined}
              >
                <Icon size={17} className="flex-shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "var(--frsh-red)" }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Dark/Light Mode Toggle */}
        <div className="px-3 pb-2">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "rgba(240,237,232,0.6)",
              fontFamily: "'Inter', sans-serif",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
            title={collapsed ? (theme === "dark" ? "Light Mode" : "Dark Mode") : undefined}
          >
            {theme === "dark" ? (
              <Sun size={16} className="flex-shrink-0" style={{ color: "#C4A35A" }} />
            ) : (
              <Moon size={16} className="flex-shrink-0" style={{ color: "#8B9EC4" }} />
            )}
            {!collapsed && (
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            )}
          </button>
        </div>

        {/* Footer */}
        {!collapsed && (
          <div className="px-4 py-3 border-t border-white/10">
            <div className="text-[10px] opacity-25" style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}>
              2026 Production Plan
            </div>
            <div className="text-[10px] opacity-20" style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}>
              9 SKUs · 4 Suppliers
            </div>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full shadow-md flex items-center justify-center transition-colors z-20"
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--muted-foreground)",
          }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>
    </aside>
  );
}
