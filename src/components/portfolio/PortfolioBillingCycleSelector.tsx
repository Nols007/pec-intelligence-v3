import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  getPortfolioBillingCycleContextLabel,
  getPortfolioBillingCycleDefinition,
  getPortfolioBillingCycleDisplayLabel,
  portfolioBillingCycles,
  type PortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";

interface PortfolioBillingCycleSelectorProps {
  value: PortfolioBillingCycle;
  onValueChange: (value: PortfolioBillingCycle) => void;
}

const triggerClassName =
  "h-8 min-w-[280px] max-w-[70vw] border-0 bg-transparent px-1.5 text-left text-sm leading-none text-text-token-primary shadow-none ring-0 focus:ring-0 md:min-w-[360px] md:max-w-[42vw]";

const PortfolioBillingCycleSelector = ({
  value,
  onValueChange,
}: PortfolioBillingCycleSelectorProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileSelect = (nextCycle: PortfolioBillingCycle) => {
    onValueChange(nextCycle);
    setMobileOpen(false);
  };

  return (
    <>
      <div className="hidden md:block">
        <Select value={value} onValueChange={(nextValue) => onValueChange(nextValue as PortfolioBillingCycle)}>
          <SelectTrigger className={triggerClassName}>
            <span className="truncate">{getPortfolioBillingCycleContextLabel(value)}</span>
          </SelectTrigger>
          <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
            {portfolioBillingCycles.map((cycle) => (
              <SelectItem key={cycle} value={cycle}>
                <div className="flex flex-col">
                  <span className="text-sm text-text-token-primary">{cycle}</span>
                  <span className="text-xs text-text-token-secondary">
                    {getPortfolioBillingCycleDisplayLabel(cycle)}
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Drawer open={mobileOpen} onOpenChange={setMobileOpen} shouldScaleBackground={false}>
        <DrawerTrigger asChild>
          <button
            type="button"
            className="flex h-8 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-transparent px-1.5 text-left text-sm leading-none text-text-token-primary outline-none transition-colors md:hidden"
            aria-label="Select billing cycle"
          >
            <span className="truncate">{getPortfolioBillingCycleContextLabel(value)}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-text-token-secondary" />
          </button>
        </DrawerTrigger>
        <DrawerContent className="border-surface-border bg-[linear-gradient(180deg,rgba(18,24,31,0.98)_0%,rgba(10,14,18,0.99)_100%)] text-text-token-primary">
          <div className="max-h-[85vh] overflow-y-auto pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <DrawerHeader className="relative gap-2 border-b border-surface-border/80 px-4 pb-4 pt-3 text-left">
              <DrawerTitle className="text-base font-semibold tracking-[0.01em] text-text-token-primary">
                Billing Cycle
              </DrawerTitle>
              <DrawerDescription className="pr-10 text-xs leading-relaxed text-text-token-secondary">
                Choose the portfolio billing window for this page. The selected cycle updates the same data and views
                as desktop.
              </DrawerDescription>
              <DrawerClose asChild>
                <button
                  type="button"
                  className="absolute right-4 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-surface-border/70 bg-surface-overlay/70 text-text-token-secondary transition-colors hover:border-accent-brand/30 hover:text-text-token-primary"
                  aria-label="Close billing cycle selector"
                >
                  <X className="h-4 w-4" />
                </button>
              </DrawerClose>
            </DrawerHeader>

            <div className="space-y-3 px-4 py-4">
              {portfolioBillingCycles.map((cycle) => {
                const definition = getPortfolioBillingCycleDefinition(cycle);
                const isActive = cycle === value;

                return (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => handleMobileSelect(cycle)}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200",
                      isActive
                        ? "border-accent-brand/50 bg-accent-brand/10 shadow-[0_18px_40px_rgba(0,0,0,0.24)]"
                        : "border-surface-border/75 bg-surface-overlay/78 hover:border-accent-brand/30 hover:bg-surface-overlay/92",
                    )}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-text-token-primary">{cycle}</span>
                        {isActive ? (
                          <span className="rounded-full border border-accent-brand/30 bg-accent-brand/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-accent-brand">
                            Selected
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs leading-relaxed text-text-token-secondary">
                        {definition.startDate} – {definition.endDate}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-text-token-disabled">
                        {definition.dayCount} {definition.dayCount === 1 ? "Day" : "Days"}
                      </p>
                    </div>

                    <div
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                        isActive
                          ? "border-accent-brand/40 bg-accent-brand text-surface-base"
                          : "border-surface-border/80 bg-black/10 text-transparent",
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default PortfolioBillingCycleSelector;
