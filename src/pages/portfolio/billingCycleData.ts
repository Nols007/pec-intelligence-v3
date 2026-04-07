import { useSyncExternalStore } from "react";

export const portfolioBillingCycles = [
  "Current Billing Cycle",
  "Previous Billing Cycle",
  "Last 3 Billing Cycles",
] as const;

export type PortfolioBillingCycle = (typeof portfolioBillingCycles)[number];

interface BillingCycleDefinition {
  periods: string[];
  startDate: string;
  endDate: string;
  dayCount: number;
}

const billingCycleDefinitions: Record<PortfolioBillingCycle, BillingCycleDefinition> = {
  "Current Billing Cycle": {
    periods: ["Mar 2026"],
    startDate: "28 Mar 2026",
    endDate: "30 Apr 2026",
    dayCount: 33,
  },
  "Previous Billing Cycle": {
    periods: ["Feb 2026"],
    startDate: "23 Feb 2026",
    endDate: "27 Mar 2026",
    dayCount: 34,
  },
  "Last 3 Billing Cycles": {
    periods: ["Jan 2026", "Feb 2026", "Mar 2026"],
    startDate: "20 Jan 2026",
    endDate: "30 Apr 2026",
    dayCount: 102,
  },
};

const billingPeriodDefinitions: Record<string, BillingCycleDefinition> = {
  "Jan 2026": {
    periods: ["Jan 2026"],
    startDate: "20 Jan 2026",
    endDate: "22 Feb 2026",
    dayCount: 34,
  },
  "Feb 2026": {
    periods: ["Feb 2026"],
    startDate: "23 Feb 2026",
    endDate: "27 Mar 2026",
    dayCount: 34,
  },
  "Mar 2026": {
    periods: ["Mar 2026"],
    startDate: "28 Mar 2026",
    endDate: "30 Apr 2026",
    dayCount: 33,
  },
};

let selectedBillingCycle: PortfolioBillingCycle = "Current Billing Cycle";

const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => selectedBillingCycle;

export const usePortfolioBillingCycle = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const setPortfolioBillingCycle = (nextCycle: PortfolioBillingCycle) => {
  selectedBillingCycle = nextCycle;
  emitChange();
};

export const getPortfolioBillingCyclePeriods = (cycle: PortfolioBillingCycle) =>
  (billingCycleDefinitions[cycle] ?? billingCycleDefinitions["Current Billing Cycle"]).periods;

export const getPortfolioBillingCycleDefinition = (cycle: PortfolioBillingCycle) =>
  billingCycleDefinitions[cycle] ?? billingCycleDefinitions["Current Billing Cycle"];

export const getPortfolioBillingCycleDisplayLabel = (cycle: PortfolioBillingCycle) =>
  `${getPortfolioBillingCycleDefinition(cycle).startDate} – ${getPortfolioBillingCycleDefinition(cycle).endDate} · ${getPortfolioBillingCycleDefinition(cycle).dayCount} Days`;

export const getPortfolioBillingCycleContextLabel = (cycle: PortfolioBillingCycle) =>
  `${cycle} · ${getPortfolioBillingCycleDisplayLabel(cycle)}`;

export const getPortfolioBillingPeriodDisplayLabel = (period: string) => {
  const definition = billingPeriodDefinitions[period];

  if (!definition) {
    return period;
  }

  return `${definition.startDate} – ${definition.endDate} · ${definition.dayCount} Days`;
};
