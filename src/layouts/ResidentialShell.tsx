import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Home, BarChart3, Zap, CreditCard, MessageCircle, LogOut, Sun, Moon, MapPin, ChevronDown } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  residentialUnits,
  residentialUnitIds,
  setActiveResidentialUnitId,
  useActiveResidentialUnitId,
  useSelectedUnit,
} from "@/lib/residential/selectedUnit";
import { useTheme, toggleTheme } from "@/hooks/useTheme";
import AppFooter from "@/components/AppFooter";

const tabs = [
  { label: "Home", icon: Home, path: "/residential" },
  { label: "Usage", icon: BarChart3, path: "/residential/usage" },
  { label: "Meters", icon: Zap, path: "/residential/meters" },
  { label: "Bills", icon: CreditCard, path: "/residential/bills" },
  { label: "Action Response", icon: MessageCircle, path: "/residential/support" },
];

const ResidentialShell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const selectedUnit = useSelectedUnit();
  const activeResidentialUnitId = useActiveResidentialUnitId();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const isActive = (path: string) =>
    path === "/residential" ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-surface-base flex flex-col max-w-md mx-auto relative">
      {/* Header */}
      <header className="flex items-center justify-between px-mobile py-3 border-b border-surface-border">
        <div className="flex-1 min-w-0">
          {/* Account switcher trigger */}
          <button
            onClick={() => setSwitcherOpen(!switcherOpen)}
            className="flex items-center gap-2 w-full text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-accent-brand/10 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-accent-brand" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-text-token-primary truncate">{selectedUnit.displayName}</p>
              <p className="text-[0.625rem] text-text-token-secondary truncate">{selectedUnit.address}</p>
            </div>
            <ChevronDown className={`w-4 h-4 text-text-token-disabled shrink-0 transition-transform ${switcherOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-8 h-8 rounded-full bg-accent-brand/15 text-accent-brand text-xs font-semibold flex items-center justify-center ml-3 shrink-0">
              {selectedUnit.residentInitials}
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

      {/* Account Switcher Panel */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          switcherOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-mobile py-3 border-b border-surface-border bg-surface-raised/50 space-y-2">
          <p className="text-[0.625rem] font-medium uppercase tracking-wide text-text-token-disabled">
            My Properties
          </p>
          {residentialUnitIds.map((unitId) => {
            const unit = residentialUnits[unitId];
            const active = unitId === activeResidentialUnitId;
            return (
              <button
                key={unitId}
                onClick={() => {
                  setActiveResidentialUnitId(unitId);
                  setSwitcherOpen(false);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                  active
                    ? "bg-accent-brand/10 border border-accent-brand/30"
                    : "bg-surface-base border border-surface-border hover:border-text-token-disabled"
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? "bg-accent-brand/20" : "bg-surface-overlay"
                }`}>
                  <MapPin className={`w-4 h-4 ${active ? "text-accent-brand" : "text-text-token-secondary"}`} />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <p className={`text-sm font-medium truncate ${active ? "text-accent-brand" : "text-text-token-primary"}`}>
                    {unit.displayName}
                  </p>
                  <p className="text-[0.625rem] text-text-token-secondary truncate">{unit.address}</p>
                </div>
                {active && (
                  <div className="w-2 h-2 rounded-full bg-accent-brand shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-mobile pt-4 pb-20">
        <Outlet />
      </main>

      {/* Footer - above nav */}
      <div className="pb-16">
        <AppFooter />
      </div>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface-raised border-t border-surface-border flex justify-around py-2 z-50">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 transition-colors ${
                active ? "text-accent-brand" : "text-text-token-secondary hover:text-text-token-primary"
              }`}
            >
              <tab.icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[0.625rem] font-medium leading-tight text-center">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default ResidentialShell;
