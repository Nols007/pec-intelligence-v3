import { CalendarRange } from "lucide-react";

import PortfolioBillingCycleSelector from "@/components/portfolio/PortfolioBillingCycleSelector";
import { cn } from "@/lib/utils";
import {
  getPortfolioBillingCycleContextLabel,
  setPortfolioBillingCycle,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";

interface PortfolioBillingCycleContextProps {
  interactive?: boolean;
  className?: string;
  label?: string;
}

const contextShellClassName =
  "max-w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-full border border-surface-border/80 bg-gradient-to-r from-surface-overlay/78 via-surface-raised/84 to-surface-overlay/78 px-3 py-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.16)] ring-1 ring-white/5 backdrop-blur-md";

const PortfolioBillingCycleContext = ({
  interactive = false,
  className,
  label = "Billing Cycle",
}: PortfolioBillingCycleContextProps) => {
  const billingCycle = usePortfolioBillingCycle();

  if (interactive) {
    return (
      <div className={cn("inline-flex min-w-0", contextShellClassName, "pr-1.5", className)}>
        <CalendarRange className="h-3.5 w-3.5 text-accent-brand" />
        <span className="hidden shrink-0 text-[0.68rem] uppercase tracking-[0.18em] text-text-token-disabled md:inline">
          {label}
        </span>
        <PortfolioBillingCycleSelector value={billingCycle} onValueChange={setPortfolioBillingCycle} />
      </div>
    );
  }

  return (
    <div className={cn("hidden md:inline-flex", contextShellClassName, className)}>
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
