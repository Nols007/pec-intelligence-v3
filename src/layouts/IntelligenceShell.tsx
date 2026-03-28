import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Radio, MapPin, Users, Building2, AlertTriangle, Zap, Cable, Shield, Settings, FileText, ChevronLeft, ChevronRight, LogOut, Sun, Moon, Menu, X } from "lucide-react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import pecLogo from "@/assets/pec-logo.png";
import { useTheme, toggleTheme } from "@/hooks/useTheme";
import { useIsMobile } from "@/hooks/use-mobile";
import AppFooter from "@/components/AppFooter";

const sections = [
  {
    title: "Watchdog",
    items: [
      { label: "National Feed", icon: Radio, path: "/intelligence" },
      { label: "Regional Map", icon: MapPin, path: "/intelligence/map" },
    ],
  },
  {
    title: "Portfolio Health",
    items: [
      { label: "Client Overview", icon: Building2, path: "/intelligence/clients" },
      { label: "Site Anomalies", icon: AlertTriangle, path: "/intelligence/anomalies" },
      { label: "Executive View", icon: Shield, path: "/intelligence/executive" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Meter Status", icon: Zap, path: "/intelligence/meters" },
      { label: "Connector Health", icon: Cable, path: "/intelligence/connectors" },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Users & Roles", icon: Users, path: "/intelligence/users" },
      { label: "System Config", icon: Settings, path: "/intelligence/config" },
      { label: "Audit Log", icon: FileText, path: "/intelligence/audit" },
    ],
  },
];

const labelMap: Record<string, string> = {
  "/intelligence": "National Feed",
  "/intelligence/map": "Regional Map",
  "/intelligence/clients": "Client Overview",
  "/intelligence/anomalies": "Site Anomalies",
  "/intelligence/executive": "Executive View",
  "/intelligence/meters": "Meter Status",
  "/intelligence/connectors": "Connector Health",
  "/intelligence/users": "Users & Roles",
  "/intelligence/config": "System Config",
  "/intelligence/audit": "Audit Log",
};

const IntelligenceShell = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useIsMobile();

  const pageLabel = labelMap[location.pathname] || "Intelligence";

  const isActive = (path: string) =>
    path === "/intelligence" ? location.pathname === path : location.pathname.startsWith(path);

  const handleNav = (path: string) => {
    navigate(path);
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <nav className="flex-1 overflow-y-auto py-2 space-y-4">
      {sections.map((section) => (
        <div key={section.title}>
          {(!collapsed || isMobile) && (
            <p className="text-micro text-text-token-disabled px-4 mb-1">{section.title.toUpperCase()}</p>
          )}
          {section.items.map((item) => {
            const active = isActive(item.path);
            const btn = (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? "text-accent-brand bg-accent-brand/10 border-l-2 border-accent-brand"
                    : "text-text-token-secondary hover:text-text-token-primary hover:bg-surface-raised border-l-2 border-transparent"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </button>
            );
            return !isMobile && collapsed ? (
              <Tooltip key={item.path}>
                <TooltipTrigger asChild>{btn}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            ) : (
              <div key={item.path}>{btn}</div>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-base flex flex-col md:flex-row">
      {/* Mobile Nav Overlay */}
      {isMobile && mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-surface-base/80 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 bg-surface-overlay border-r border-surface-border flex flex-col h-full z-10">
            <div className="flex items-center justify-between px-4 py-4 border-b border-surface-border">
              <img src={pecLogo} alt="PEC" className="h-8 w-auto" />
              <button onClick={() => setMobileNavOpen(false)} className="text-text-token-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      {!isMobile && (
        <aside
          className={`h-screen sticky top-0 flex flex-col bg-surface-overlay border-r border-surface-border transition-all duration-200 ${
            collapsed ? "w-16" : "w-60"
          }`}
        >
          <div className="flex items-center gap-2 px-4 py-4 border-b border-surface-border">
            <img src={pecLogo} alt="PEC" className={collapsed ? "h-6 w-auto" : "h-8 w-auto"} />
            {!collapsed && <span className="text-micro text-text-token-disabled">Intelligence</span>}
          </div>
          {sidebarContent}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center py-3 border-t border-surface-border text-text-token-disabled hover:text-text-token-secondary transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </aside>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-mobile md:px-page py-3 border-b border-surface-border">
          <div className="flex items-center gap-3">
            {isMobile && (
              <button onClick={() => setMobileNavOpen(true)} className="text-text-token-secondary">
                <Menu className="w-5 h-5" />
              </button>
            )}
            <p className="text-small text-text-token-disabled">Intelligence / {pageLabel}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-8 h-8 rounded-full bg-accent-brand/15 text-accent-brand text-xs font-semibold flex items-center justify-center">
                JD
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-surface-overlay border-surface-border">
              <DropdownMenuItem onClick={toggleTheme} className="text-text-token-secondary">
                {theme === "dark" ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/login")} className="text-text-token-secondary">
                <LogOut className="w-4 h-4 mr-2" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-mobile md:p-page overflow-y-auto">
          <Outlet />
        </main>

        <AppFooter />
      </div>
    </div>
  );
};

export default IntelligenceShell;
