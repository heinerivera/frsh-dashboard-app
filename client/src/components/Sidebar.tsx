// FRSH CO Sidebar — Clean-Room Operations design
// Deep teal background, Space Grotesk brand mark, persistent nav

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
} from "lucide-react";

const SIDEBAR_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-sidebar-texture-UK2XJXW7ymcCrKYN7MuJms.webp";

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

  return (
    <aside
      className="relative flex flex-col h-screen transition-all duration-300 ease-in-out flex-shrink-0"
      style={{
        width: collapsed ? "68px" : "228px",
        background: `url(${SIDEBAR_BG}) center/cover, #0E4D4D`,
      }}
    >
      {/* Overlay for depth */}
      <div className="absolute inset-0 bg-[#0E4D4D]/85 pointer-events-none" />

      {/* Content */}
      <div className="relative flex flex-col h-full z-10">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-[#E8533A] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>F</span>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-white font-bold text-base leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                FRSH CO
              </div>
              <div className="text-white/50 text-xs leading-tight" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                ORDER 2121
              </div>
            </div>
          )}
        </div>

        {/* Season badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 mb-1 px-3 py-1.5 rounded-md bg-white/8 border border-white/10">
            <div className="text-white/40 text-[10px] uppercase tracking-widest" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Season</div>
            <div className="text-white text-xs font-semibold mt-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>SS26 / FW26</div>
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left
                  ${isActive
                    ? "bg-white/15 text-white"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                style={{ fontFamily: "'Inter', sans-serif" }}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#E8533A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="px-4 py-3 border-t border-white/10">
            <div className="text-white/30 text-[10px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              2026 Production Plan
            </div>
            <div className="text-white/20 text-[10px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              9 SKUs · 4 Suppliers
            </div>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-[#E5E3DF] shadow-sm flex items-center justify-center text-[#0E4D4D] hover:bg-[#E8F4F4] transition-colors z-20"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>
    </aside>
  );
}
