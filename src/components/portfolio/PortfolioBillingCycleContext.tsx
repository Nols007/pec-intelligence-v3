import { CalendarRange } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  getPortfolioBillingCycleContextLabel,
  getPortfolioBillingCycleDisplayLabel,
  portfolioBillingCycles,
  setPortfolioBillingCycle,
  usePortfolioBillingCycle,
  type PortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

interface PortfolioBillingCycleContextProps {
  interactive?: boolean;
  className?: string;
  label?: string;
}

const contextShellClassName =
  "inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-full border border-surface-border/80 bg-gradient-to-r from-surface-overlay/78 via-surface-raised/84 to-surface-overlay/78 px-3 py-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.16)] ring-1 ring-white/5 backdrop-blur-md";

const PortfolioBillingCycleContext = ({
  interactive = false,
  className,
  label = "Billing Cycle",
}: PortfolioBillingCycleContextProps) => {
  const billingCycle = usePortfolioBillingCycle();

  if (interactive) {
    return (
      <div className={cn(contextShellClassName, "pr-1.5", className)}>
        <CalendarRange className="h-3.5 w-3.5 text-accent-brand" />
        <span className="hidden shrink-0 text-[0.68rem] uppercase tracking-[0.18em] text-text-token-disabled md:inline">
          {label}
        </span>
        <Select
          value={billingCycle}
          onValueChange={(value) => setPortfolioBillingCycle(value as PortfolioBillingCycle)}
        >
          <SelectTrigger className="h-8 min-w-[280px] max-w-[70vw] border-0 bg-transparent px-1.5 text-left text-sm leading-none text-text-token-primary shadow-none ring-0 focus:ring-0 md:min-w-[360px] md:max-w-[42vw]">
            <span className="truncate">{getPortfolioBillingCycleContextLabel(billingCycle)}</span>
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
    );
  }

  return (
    <div className={cn(contextShellClassName, className)}>
      <CalendarRange className="h-3.5 w-3.5 text-accent-brand/90" />
      <span className="shrink-0 text-[0.7rem] uppercase tracking-[0.16em] text-text-token-disabled">
        {label}
      </span>
      <span className="text-sm leading-none text-text-token-primary">
        {getPortfolioBillingCycleContextLabel(billingCycle)}
      </span>
    </div>
  );
};

export default PortfolioBillingCycleContext;
