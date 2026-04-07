import { useSyncExternalStore } from "react";

export const portfolioActionTypes = [
  "Schedule Inspection",
  "Request Technical Review",
  "Escalate to PEC Operations",
  "Monitor Only",
] as const;

export const portfolioActionPriorities = ["Critical", "High", "Normal"] as const;

export const portfolioActionTeams = [
  "Field Services",
  "Metering",
  "Utility Analyst",
  "Internal Operations",
] as const;

export const portfolioOperationStatuses = ["Pending", "In Progress", "Completed"] as const;
export const portfolioOperationSources = [
  "Site Alert",
  "Meter Health",
  "Consumption Review",
  "Billing Review",
  "Site Detail",
] as const;

export type PortfolioActionType = (typeof portfolioActionTypes)[number];
export type PortfolioActionPriority = (typeof portfolioActionPriorities)[number];
export type PortfolioActionTeam = (typeof portfolioActionTeams)[number];
export type PortfolioOperationStatus = (typeof portfolioOperationStatuses)[number];
export type PortfolioOperationSource = (typeof portfolioOperationSources)[number];

export interface PortfolioOperation {
  id: string;
  siteName: string;
  unitOrMeter: string;
  actionType: PortfolioActionType;
  priority: PortfolioActionPriority;
  team: PortfolioActionTeam;
  preferredTiming: string;
  notes: string;
  status: PortfolioOperationStatus;
  createdAt: string;
  sourceContext: PortfolioOperationSource;
}

export interface PortfolioOperationInput {
  siteName: string;
  unitOrMeter: string;
  actionType: PortfolioActionType;
  priority: PortfolioActionPriority;
  team: PortfolioActionTeam;
  preferredTiming: string;
  notes: string;
  status?: PortfolioOperationStatus;
  sourceContext: PortfolioOperationSource;
}

const seededOperations: PortfolioOperation[] = [
  {
    id: "op-sandton-inspection",
    siteName: "Sandton Office Park",
    unitOrMeter: "Unit 7B · MEL-0042",
    actionType: "Schedule Inspection",
    priority: "Critical",
    team: "Field Services",
    preferredTiming: "Immediate response",
    notes: "Offline meter inspection completed against the 34-day stale read to preserve portfolio stability.",
    status: "Completed",
    createdAt: "2026-04-05T06:55:00+02:00",
    sourceContext: "Site Alert",
  },
  {
    id: "op-rosebank-review",
    siteName: "Rosebank Heights",
    unitOrMeter: "Unit 3A · MEL-0101",
    actionType: "Request Technical Review",
    priority: "High",
    team: "Utility Analyst",
    preferredTiming: "Within 24 hours",
    notes: "Legacy meter risk requires analyst review before further operational escalation.",
    status: "Pending",
    createdAt: "2026-04-05T08:20:00+02:00",
    sourceContext: "Meter Health",
  },
  {
    id: "op-centurion-review",
    siteName: "Centurion Mall",
    unitOrMeter: "Store 4 · MEL-0102",
    actionType: "Request Technical Review",
    priority: "High",
    team: "Utility Analyst",
    preferredTiming: "Today",
    notes: "Elevated consumption remains above baseline and requires operational review before further escalation.",
    status: "In Progress",
    createdAt: "2026-04-05T09:40:00+02:00",
    sourceContext: "Consumption Review",
  },
  {
    id: "op-greenfields-review",
    siteName: "Greenfields Complex",
    unitOrMeter: "Unit 23 · MWL-0088",
    actionType: "Request Technical Review",
    priority: "Normal",
    team: "Utility Analyst",
    preferredTiming: "This week",
    notes: "Warning follow-up logged to confirm whether the elevated usage needs field escalation.",
    status: "Pending",
    createdAt: "2026-04-04T15:10:00+02:00",
    sourceContext: "Site Alert",
  },
  {
    id: "op-parkview-monitor",
    siteName: "Parkview Estate",
    unitOrMeter: "Unit 1A · MWL-0091",
    actionType: "Monitor Only",
    priority: "Normal",
    team: "Metering",
    preferredTiming: "Next billing cycle",
    notes: "No current risk escalation required. Maintain observation through the next cycle.",
    status: "Completed",
    createdAt: "2026-04-03T11:30:00+02:00",
    sourceContext: "Meter Health",
  },
];

let operations = seededOperations;
let nextOperationId = seededOperations.length + 1;

const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => operations;

export const usePortfolioOperations = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const isOpenPortfolioOperation = (operation: PortfolioOperation) =>
  operation.status !== "Completed";

export const getPortfolioOperationSourceLabel = (sourceContext: PortfolioOperationSource) => {
  const sourceLabels: Record<PortfolioOperationSource, string> = {
    "Site Alert": "Created from Site Alert",
    "Meter Health": "Created from Meter Health",
    "Consumption Review": "Created from Consumption Review",
    "Billing Review": "Created from Billing Review",
    "Site Detail": "Created from Site Detail",
  };

  return sourceLabels[sourceContext];
};

export const getSiteOpenOperations = (siteName: string, items: PortfolioOperation[]) =>
  items.filter((operation) => operation.siteName === siteName && isOpenPortfolioOperation(operation));

export const getSiteActionResponseSignal = (siteName: string, items: PortfolioOperation[]) => {
  const openOperations = getSiteOpenOperations(siteName, items);
  const inProgressCount = openOperations.filter((operation) => operation.status === "In Progress").length;
  const pendingCount = openOperations.filter((operation) => operation.status === "Pending").length;

  if (openOperations.length === 0) {
    return {
      count: 0,
      label: "None",
      tone: "calm" as const,
    };
  }

  if (inProgressCount > 0) {
    return {
      count: openOperations.length,
      label: `${openOperations.length} Active`,
      tone: "active" as const,
    };
  }

  return {
    count: pendingCount,
    label: `${pendingCount} Pending`,
    tone: pendingCount > 1 ? ("active" as const) : ("pending" as const),
  };
};

export const createPortfolioOperation = (input: PortfolioOperationInput) => {
  const operation: PortfolioOperation = {
    id: `op-runtime-${nextOperationId++}`,
    status: input.status ?? "Pending",
    createdAt: new Date().toISOString(),
    ...input,
  };

  operations = [operation, ...operations];
  emitChange();
  return operation;
};

export const updatePortfolioOperation = (id: string, updates: Partial<PortfolioOperation>) => {
  operations = operations.map((operation) =>
    operation.id === id ? { ...operation, ...updates } : operation,
  );
  emitChange();
};

export const formatOperationCreatedAt = (createdAt: string) =>
  new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date(createdAt))
    .replace(",", " ·");
