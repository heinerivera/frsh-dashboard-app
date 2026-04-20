// Sidebar — Midnight Neon Theme
// bg: #060A12 deep midnight · accent: #00D4FF cyan neon · active glow

import { useState } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard, Package, Grid3X3, Warehouse,
  ShoppingCart, ChevronLeft, ChevronRight, TrendingUp, Sun, Moon, ShoppingBag,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { FRSH_LOGO_URL, NEON } from "@/lib/data";
import { CURRENT_USER } from "@/lib/constants";
import { UserButton, useUser } from "@clerk/clerk-react";

const clerkEnabled = !!import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

// Split into its own component so useUser() only runs under ClerkProvider.
function ClerkUserFooter({ collapsed }: { collapsed: boolean }) {
  const { user } = useUser();
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.primaryEmailAddress?.emailAddress ||
    "Signed in";
  const role =
    (user?.publicMetadata?.role as string | undefined) ?? "viewer";
  return (
    <div className="flex items-center gap-2 pt-3">
      <UserButton appearance={{ elements: { avatarBox: { width: 24, height: 24 } } }} />
      {!collapsed && (
        <div className="flex-1 overflow-hidden">
          <div className="text-xs font-medium truncate" style={{ color: "rgba(240,244,255,0.7)", fontFamily: "'Inter', sans-serif" }}>{name}</div>
          <div className="text-[10px] truncate" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'IBM Plex Mono', monospace" }}>{role}</div>
        </div>
      )}
    </div>
  );
}

const navItems = [
  { path: "/",          label: "Dashboard",       icon: LayoutDashboard },
  { path: "/catalog",   label: "Product Catalog",  icon: Package },
  { path: "/sizes",     label: "Size Matrix",      icon: Grid3X3 },
  { path: "/inventory", label: "Inventory",        icon: Warehouse },
  { path: "/orders",    label: "Purchase Orders",  icon: ShoppingCart },
  { path: "/analytics", label: "Analytics",        icon: TrendingUp },
  { path: "/shopify",   label: "Shopify",           icon: ShoppingBag, accent: "#96BF48" },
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
        background: "#060A12",
        borderRight: "1px solid rgba(0,212,255,0.1)",
      }}
    >
      {/* Subtle neon grid background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(0,212,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.02) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }} />

      <div className="relative flex flex-col h-full z-10">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: "1px solid rgba(0,212,255,0.1)" }}>
          <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center"
            style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)" }}>
            <img src={FRSH_LOGO_URL} alt="FRSH" className="w-7 h-7 object-contain" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="font-bold text-base leading-tight" style={{ color: NEON.blue, fontFamily: "'Space Grotesk', sans-serif", textShadow: `0 0 12px ${NEON.blue}60` }}>
                frsh.
              </div>
              <div className="text-[10px] leading-tight" style={{ color: "rgba(0,212,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>
                ORDERS 2120 · 2121
              </div>
            </div>
          )}
        </div>

        {/* Season badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 mb-1 px-3 py-1.5 rounded-lg" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.1)" }}>
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(0,212,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>
              Season
            </div>
            <div className="text-xs font-semibold mt-0.5" style={{ color: "rgba(240,244,255,0.8)", fontFamily: "'Space Grotesk', sans-serif" }}>
              SS26 / FW26
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon, ...rest }) => {
            const accent = (rest as { accent?: string }).accent ?? NEON.blue;
            const isActive = location === path;
            const hexToRgba = (hex: string, a: number) => {
              const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
              return `rgba(${r},${g},${b},${a})`;
            };
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left"
                style={{
                  background: isActive ? hexToRgba(accent, 0.12) : "transparent",
                  color: isActive ? accent : "rgba(240,244,255,0.4)",
                  fontFamily: "'Inter', sans-serif",
                  boxShadow: isActive ? `inset 0 0 0 1px ${hexToRgba(accent, 0.2)}` : "none",
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = hexToRgba(accent, 0.06);
                    (e.currentTarget as HTMLElement).style.color = "rgba(240,244,255,0.75)";
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "rgba(240,244,255,0.4)";
                  }
                }}
                title={collapsed ? label : undefined}
              >
                <Icon size={17} className="flex-shrink-0" style={{ filter: isActive ? `drop-shadow(0 0 4px ${accent})` : "none" }} />
                {!collapsed && <span className="truncate">{label}</span>}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 6px ${accent}` }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Dark/Light Mode Toggle */}
        <div className="px-3 pb-2">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(0,212,255,0.05)",
              color: "rgba(240,244,255,0.45)",
              fontFamily: "'Inter', sans-serif",
              border: "1px solid rgba(0,212,255,0.1)",
            }}
            title={collapsed ? (theme === "dark" ? "Light Mode" : "Dark Mode") : undefined}
          >
            {theme === "dark" ? (
              <Sun size={16} className="flex-shrink-0" style={{ color: NEON.yellow }} />
            ) : (
              <Moon size={16} className="flex-shrink-0" style={{ color: NEON.blue }} />
            )}
            {!collapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
          </button>
        </div>

        {/* Footer */}
        <div className="px-3 pb-4" style={{ borderTop: "1px solid rgba(0,212,255,0.08)" }}>
          {clerkEnabled ? (
            <ClerkUserFooter collapsed={collapsed} />
          ) : (
            <div className="flex items-center gap-2 pt-3">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{ background: NEON.blue, color: "#000", fontFamily: "'Space Grotesk', sans-serif" }}>
                {CURRENT_USER.initial}
              </div>
              {!collapsed && (
                <div className="flex-1 overflow-hidden">
                  <div className="text-xs font-medium truncate" style={{ color: "rgba(240,244,255,0.7)", fontFamily: "'Inter', sans-serif" }}>{CURRENT_USER.name}</div>
                  <div className="text-[10px] truncate" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'IBM Plex Mono', monospace" }}>{CURRENT_USER.role}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-20 transition-all"
        style={{
          background: "#0D1220",
          border: `1px solid rgba(0,212,255,0.25)`,
          color: NEON.blue,
        }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
