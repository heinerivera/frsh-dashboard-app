import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import { ThemeProvider } from "./contexts/ThemeContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Catalog from "./pages/Catalog";
import SizeMatrix from "./pages/SizeMatrix";
import Inventory from "./pages/Inventory";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
import Shopify from "./pages/Shopify";
import NotFound from "./pages/NotFound";
import { isDemoMode } from "@/data";

function Layout({ children }: { children: React.ReactNode }) {
  const demo = isDemoMode();
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {demo && (
        <div
          className="px-4 py-2 text-xs font-medium text-center"
          style={{
            background: "rgba(255,230,0,0.1)",
            color: "#FFE600",
            borderBottom: "1px solid rgba(255,230,0,0.2)",
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          📁 DEMO MODE — displaying seed data. Connect real data sources to see live numbers.
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/catalog" component={Catalog} />
        <Route path="/sizes" component={SizeMatrix} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/orders" component={Orders} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/shopify" component={Shopify} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="light" switchable>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </ThemeProvider>
  );
}
