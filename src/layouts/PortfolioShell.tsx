import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Map, Building2, Zap, BarChart3, Receipt, FileText, Settings, ChevronLeft, ChevronRight, LogOut, Presentation } from "lucide-react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import pecLogo from "@/assets/pec-logo.png";

const sections = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/portfolio" },
      { label: "Map View", icon: Map, path: "/portfolio/map" },
    ],
  },
  {
    title: "Sites",
    items: [
      { label: "Site List", icon: Building2, path: "/portfolio/sites" },
    ],
  },
  {
    title: "Meters",
    items: [
      { label: "All Meters", icon: Zap, path: "/portfolio/meters" },
    ],
  },
  {
    title: "Analytics",
    items: [
      { label: "Consumption", icon: BarChart3, path: "/portfolio/consumption" },
      { label: "Billing", icon: Receipt, path: "/portfolio/billing" },
      { label: "Reports", icon: FileText, path: "/portfolio/reports" },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "Settings", icon: Settings, path: "/portfolio/settings" },
    ],
  },
];

const labelMap: Record<string, string> = {
  "/portfolio": "Dashboard",
  "/portfolio/map": "Map View",
  "/portfolio/sites": "Site List",
  "/portfolio/meters": "All Meters",
  "/portfolio/consumption": "Consumption",
  "/portfolio/billing": "Billing",
  "/portfolio/reports": "Reports",
  "/portfolio/settings": "Settings",
};

const PortfolioShell = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pageLabel = location.pathname.startsWith("/portfolio/sites/")
    ? `Sites / ${decodeURIComponent(location.pathname.split("/").pop() || "")}`
    : labelMap[location.pathname] || "Dashboard";

  const isActive = (path: string) =>
    path === "/portfolio" ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-surface-base flex">
      {/* Sidebar */}
      <aside
        className={`h-screen sticky top-0 flex flex-col bg-surface-overlay border-r border-surface-border transition-all duration-200 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-surface-border">
          <img src={pecLogo} alt="PEC" className={collapsed ? "h-6 w-auto" : "h-8 w-auto"} />
          {!collapsed && <span className="text-micro text-text-token-disabled">Portfolio</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 space-y-4">
          {sections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="text-micro text-text-token-disabled px-4 mb-1">{section.title.toUpperCase()}</p>
              )}
              {section.items.map((item) => {
                const active = isActive(item.path);
                const btn = (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
                      active
                        ? "text-accent-brand bg-accent-brand/10 border-l-2 border-accent-brand"
                        : "text-text-token-secondary hover:text-text-token-primary hover:bg-surface-raised border-l-2 border-transparent"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
                return collapsed ? (
                  <Tooltip key={item.path}>
                    <TooltipTrigger asChild>{btn}</TooltipTrigger>
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                ) : (
                  btn
                );
              })}
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center py-3 border-t border-surface-border text-text-token-disabled hover:text-text-token-secondary transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="flex items-center justify-between px-page py-3 border-b border-surface-border">
          <p className="text-small text-text-token-disabled">Portfolio / {pageLabel}</p>
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" onClick={() => navigate("/portfolio/present")} className="border-surface-border">
              <Presentation className="w-3.5 h-3.5 mr-1.5" /> Present
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-8 h-8 rounded-full bg-accent-brand/15 text-accent-brand text-xs font-semibold flex items-center justify-center">
                  JD
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-surface-overlay border-surface-border">
                <DropdownMenuItem onClick={() => navigate("/login")} className="text-text-token-secondary">
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-page overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PortfolioShell;
