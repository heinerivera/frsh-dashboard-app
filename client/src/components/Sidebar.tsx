// FRSH CO Sidebar — Brand Logo Palette
// Deep periwinkle navy sidebar, periwinkle accent, blush secondary
// Includes dark/light mode toggle

import { useState } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard, Package, Grid3X3, Warehouse,
  ShoppingCart, ChevronLeft, ChevronRight, TrendingUp, Sun, Moon,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const navItems = [
  { path: "/",          label: "Dashboard",       icon: LayoutDashboard },
  { path: "/catalog",   label: "Product Catalog",  icon: Package },
  { path: "/sizes",     label: "Size Matrix",      icon: Grid3X3 },
  { path: "/inventory", label: "Inventory",        icon: Warehouse },
  { path: "/orders",    label: "Purchase Orders",  icon: ShoppingCart },
  { path: "/analytics", label: "Analytics",        icon: TrendingUp },
];

export default function Sidebar() {
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className="relative flex flex-col h-screen transition-all duration-300 ease-in-out flex-shrink-0"
      style={{ width: collapsed ? "68px" : "228px", background: "var(--sidebar)" }}
    >
      <div className="relative flex flex-col h-full z-10">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm"
            style={{
              background: "var(--frsh-secondary)",
              color: "var(--frsh-primary)",
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 15,
            }}
          >
            f.
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="font-bold text-base leading-tight" style={{ color: "var(--sidebar-foreground)", fontFamily: "'Space Grotesk', sans-serif" }}>
                frsh.
              </div>
              <div className="text-xs leading-tight opacity-40" style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}>
                ORDER 2121
              </div>
            </div>
          )}
        </div>

        {/* Season badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 mb-1 px-3 py-1.5 rounded-md border border-white/10" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="text-[10px] uppercase tracking-widest opacity-40" style={{ color: "var(--sidebar-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}>
              Season
            </div>
            <div className="text-xs font-semibold mt-0.5" style={{ color: "var(--sidebar-foreground)", fontFamily: "'Space Grotesk', sans-serif" }}>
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
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 text-left"
                style={{
                  background: isActive ? "rgba(168,180,212,0.20)" : "transparent",
                  color: isActive ? "var(--frsh-primary)" : "rgba(240,235,230,0.50)",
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
                    (e.currentTarget as HTMLElement).style.color = "rgba(240,235,230,0.50)";
                  }
                }}
                title={collapsed ? label : undefined}
              >
                <Icon size={17} className="flex-shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "var(--frsh-primary)" }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Dark/Light Mode Toggle */}
        <div className="px-3 pb-2">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "rgba(240,235,230,0.55)",
              fontFamily: "'Inter', sans-serif",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
            title={collapsed ? (theme === "dark" ? "Light Mode" : "Dark Mode") : undefined}
          >
            {theme === "dark" ? (
              <Sun size={16} className="flex-shrink-0" style={{ color: "#E8D5C8" }} />
            ) : (
              <Moon size={16} className="flex-shrink-0" style={{ color: "#A8B4D4" }} />
            )}
            {!collapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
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
          style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>
    </aside>
  );
}
