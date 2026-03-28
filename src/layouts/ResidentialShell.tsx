import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Home, BarChart3, Zap, CreditCard, MessageCircle, LogOut, Sun, Moon } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  residentialUnitIds,
  setActiveResidentialUnitId,
  useActiveResidentialUnitId,
  useSelectedUnit,
} from "@/lib/residential/selectedUnit";

const tabs = [
  { label: "Home", icon: Home, path: "/residential" },
  { label: "Usage", icon: BarChart3, path: "/residential/usage" },
  { label: "Meters", icon: Zap, path: "/residential/meters" },
  { label: "Bills", icon: CreditCard, path: "/residential/bills" },
  { label: "Support", icon: MessageCircle, path: "/residential/support" },
];

const ResidentialShell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [dark, setDark] = useState(true);
  const selectedUnit = useSelectedUnit();
  const activeResidentialUnitId = useActiveResidentialUnitId();

  const isActive = (path: string) =>
    path === "/residential" ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-surface-base flex flex-col max-w-md mx-auto relative">
      {/* Header */}
      <header className="flex items-center justify-between px-mobile py-3 border-b border-surface-border">
        <div>
          <p className="text-subhead text-text-token-primary">{selectedUnit.displayName}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-8 h-8 rounded-full bg-accent-brand/15 text-accent-brand text-xs font-semibold flex items-center justify-center">
              {selectedUnit.residentInitials}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-surface-overlay border-surface-border">
            <DropdownMenuItem onClick={() => setDark(!dark)} className="text-text-token-secondary">
              {dark ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
              {dark ? "Light mode" : "Dark mode"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/login")} className="text-text-token-secondary">
              <LogOut className="w-4 h-4 mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="px-mobile pt-3">
        <div className="rounded-xl border border-dashed border-surface-border bg-surface-raised/60 p-2">
          <p className="text-[0.625rem] font-medium uppercase tracking-wide text-text-token-disabled">
            Dev Unit Switcher
          </p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {residentialUnitIds.map((unitId) => {
              const active = unitId === activeResidentialUnitId;

              return (
                <button
                  key={unitId}
                  type="button"
                  onClick={() => setActiveResidentialUnitId(unitId)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-accent-brand bg-accent-brand text-white"
                      : "border-surface-border bg-surface-base text-text-token-secondary hover:text-text-token-primary"
                  }`}
                >
                  {unitId}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-mobile pt-4 pb-20">
        <Outlet />
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface-raised border-t border-surface-border flex justify-around py-2">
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
              <span className="text-[0.625rem] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default ResidentialShell;
