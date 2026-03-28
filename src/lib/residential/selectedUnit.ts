import { useSyncExternalStore } from "react";

export interface ResidentialSupportTicket {
  id: string;
  title: string;
  category: string;
  opened: string;
  status: "Open" | "In Progress" | "Resolved";
  lastUpdate: string;
}

export interface ResidentialSelectedUnit {
  id: string;
  unitNumber: string;
  propertyName: string;
  displayName: string;
  address: string;
  residentName: string;
  residentInitials: string;
  home: {
    currentBalance: string;
    balanceSubtitle: string;
    balanceTrendValue: string;
    monthToDateKwh: string;
    monthToDateSpend: string;
    usageTrendValue: string;
    alertTitle: string;
    alertDetail: string;
    alertMeta: string;
    insights: string[];
  };
  usage: {
    dailyData: Array<{
      day: number;
      kWh: number;
      cost: number;
    }>;
    projectedCycleCost: string;
    projectedCycleSubtitle: string;
    projectedCycleTrendValue: string;
    comparisonValue: string;
    comparisonSubtitle: string;
    comparisonTrendValue: string;
    comparisonPeriod: string;
    insights: string[];
  };
  meters: Array<{
    key: string;
    label: string;
    meterId: string;
    stsVersion?: string;
    lastRead: string;
    status: "active" | "offline" | "not-installed";
    balance?: string;
    stale?: boolean;
    utilityType: "electricity" | "water" | "gas";
  }>;
  bills: {
    currentPeriodLabel: string;
    currentAmount: string;
    dueLabel: string;
    lineItems: Array<{
      label: string;
      amount: string;
      detail?: string;
    }>;
    history: Array<{
      month: string;
      amount: string;
      status: "Due" | "Paid";
    }>;
  };
  support: {
    initialTickets: ResidentialSupportTicket[];
    phone: string;
    email: string;
  };
}

export type ResidentialUnitId =
  | "unit-23-greenfields"
  | "unit-12-greenfields"
  | "unit-45-rivergate";

const buildDailyData = (baseKwh: number, baseCost: number, variance: number) =>
  Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    kWh: +(baseKwh + ((i * 7) % variance) + (i % 3) * 0.4).toFixed(1),
    cost: +(baseCost + ((i * 13) % (variance * 2))).toFixed(0),
  }));

let activeResidentialUnitId: ResidentialUnitId = "unit-12-greenfields";
const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const residentialUnits: Record<ResidentialUnitId, ResidentialSelectedUnit> = {
  "unit-23-greenfields": {
    id: "unit-23-greenfields",
    unitNumber: "Unit 23",
    propertyName: "Greenfields",
    displayName: "Unit 23 · Greenfields",
    address: "23 Greenfields Estate, Sandton, Johannesburg",
    residentName: "Nols",
    residentInitials: "JD",
    home: {
      currentBalance: "R 312.40",
      balanceSubtitle: "≈ 14 days at current usage rate",
      balanceTrendValue: "R 45",
      monthToDateKwh: "342",
      monthToDateSpend: "R 680 spend this cycle",
      usageTrendValue: "12%",
      alertTitle: "Prepaid balance low",
      alertDetail: "At current usage, your electricity will run out in ~3 days. Top up to avoid disconnection.",
      alertMeta: "Balance checked 2 hours ago",
      insights: [
        "Your electricity consumption spiked 38% this week, correlating with a faulty geyser timer identified on meter MEL-0042. Estimated monthly cost impact: R 420. Scheduling an inspection could save R 5,040 annually.",
        "Your average daily consumption has dropped to 11.4 kWh — below the Greenfields complex average of 14.2 kWh. You're on track for a lower bill this cycle.",
      ],
    },
    usage: {
      dailyData: buildDailyData(8.2, 16, 10),
      projectedCycleCost: "R 1,820",
      projectedCycleSubtitle: "Based on 18-day average",
      projectedCycleTrendValue: "R 210",
      comparisonValue: "+ R 210",
      comparisonSubtitle: "You used 12% more electricity",
      comparisonTrendValue: "12%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "Your highest-use days were 14-16 March, consistent with the Gauteng heatwave. Cooling-related consumption typically normalises within 5 days of temperature returning to seasonal average.",
      ],
    },
    meters: [
      {
        key: "electricity",
        label: "Electricity",
        meterId: "MEL-0042",
        stsVersion: "STS-2",
        lastRead: "2 hours ago",
        status: "active",
        balance: "R 312.40",
        utilityType: "electricity",
      },
      {
        key: "water",
        label: "Water",
        meterId: "MWL-0088",
        lastRead: "6 hours ago",
        status: "active",
        utilityType: "water",
      },
      {
        key: "gas",
        label: "Gas",
        meterId: "",
        lastRead: "",
        status: "not-installed",
        utilityType: "gas",
      },
    ],
    bills: {
      currentPeriodLabel: "March 2026",
      currentAmount: "R 1,820.00",
      dueLabel: "Due: 15 Apr 2026",
      lineItems: [
        { label: "Electricity", amount: "R 680.00", detail: "342 kWh" },
        { label: "Water", amount: "R 180.00", detail: "9 kL" },
        { label: "Levies", amount: "R 850.00" },
        { label: "VAT (15%)", amount: "R 110.00" },
      ],
      history: [
        { month: "March 2026", amount: "R 1,820", status: "Due" },
        { month: "February 2026", amount: "R 1,610", status: "Paid" },
        { month: "January 2026", amount: "R 1,540", status: "Paid" },
        { month: "December 2025", amount: "R 1,480", status: "Paid" },
        { month: "November 2025", amount: "R 1,390", status: "Paid" },
        { month: "October 2025", amount: "R 1,520", status: "Paid" },
      ],
    },
    support: {
      initialTickets: [
        {
          id: "TKT-001",
          title: "Billing query — March 2026",
          category: "Billing",
          opened: "22 Mar 2026",
          status: "In Progress",
          lastUpdate: "25 Mar — Under review by accounts",
        },
      ],
      phone: "0800 123 456",
      email: "support@pec.co.za",
    },
  },
  "unit-12-greenfields": {
    id: "unit-12-greenfields",
    unitNumber: "Unit 12",
    propertyName: "Greenfields",
    displayName: "Unit 12 · Greenfields",
    address: "12 Greenfields Estate, Sandton, Johannesburg",
    residentName: "Lebo",
    residentInitials: "LM",
    home: {
      currentBalance: "R 1,142.80",
      balanceSubtitle: "≈ 31 days at current usage rate",
      balanceTrendValue: "R 180",
      monthToDateKwh: "219",
      monthToDateSpend: "R 438 spend this cycle",
      usageTrendValue: "6%",
      alertTitle: "Usage stable this week",
      alertDetail: "Your daily electricity use has remained within your normal weekday pattern. No urgent action is needed right now.",
      alertMeta: "Latest read received 1 hour ago",
      insights: [
        "Your unit is trending 18% below the Greenfields complex average this month, mainly due to lower overnight baseload usage.",
        "Water usage increased slightly over the past 7 days, but remains within the expected range for a two-bedroom unit.",
      ],
    },
    usage: {
      dailyData: buildDailyData(5.4, 11, 7),
      projectedCycleCost: "R 1,140",
      projectedCycleSubtitle: "Based on 18-day average",
      projectedCycleTrendValue: "R 64",
      comparisonValue: "+ R 64",
      comparisonSubtitle: "You used 6% more electricity",
      comparisonTrendValue: "6%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "Mid-month consumption increased on weekends, which often suggests more daytime occupancy rather than equipment inefficiency.",
      ],
    },
    meters: [
      {
        key: "electricity",
        label: "Electricity",
        meterId: "MEL-0012",
        stsVersion: "STS-2",
        lastRead: "1 hour ago",
        status: "active",
        balance: "R 1,142.80",
        utilityType: "electricity",
      },
      {
        key: "water",
        label: "Water",
        meterId: "MWL-0012",
        lastRead: "3 hours ago",
        status: "active",
        utilityType: "water",
      },
      {
        key: "gas",
        label: "Gas",
        meterId: "",
        lastRead: "",
        status: "not-installed",
        utilityType: "gas",
      },
    ],
    bills: {
      currentPeriodLabel: "March 2026",
      currentAmount: "R 1,276.00",
      dueLabel: "Due: 15 Apr 2026",
      lineItems: [
        { label: "Electricity", amount: "R 438.00", detail: "219 kWh" },
        { label: "Water", amount: "R 148.00", detail: "7 kL" },
        { label: "Levies", amount: "R 580.00" },
        { label: "VAT (15%)", amount: "R 110.00" },
      ],
      history: [
        { month: "March 2026", amount: "R 1,276", status: "Due" },
        { month: "February 2026", amount: "R 1,212", status: "Paid" },
        { month: "January 2026", amount: "R 1,194", status: "Paid" },
        { month: "December 2025", amount: "R 1,168", status: "Paid" },
        { month: "November 2025", amount: "R 1,146", status: "Paid" },
        { month: "October 2025", amount: "R 1,180", status: "Paid" },
      ],
    },
    support: {
      initialTickets: [
        {
          id: "TKT-014",
          title: "Water meter reading query",
          category: "Meter",
          opened: "18 Mar 2026",
          status: "Open",
          lastUpdate: "18 Mar — Awaiting technician feedback",
        },
      ],
      phone: "0800 123 456",
      email: "support@pec.co.za",
    },
  },
  "unit-45-rivergate": {
    id: "unit-45-rivergate",
    unitNumber: "Unit 45",
    propertyName: "Rivergate",
    displayName: "Unit 45 · Rivergate",
    address: "45 Rivergate Complex, Centurion, Pretoria",
    residentName: "Aisha",
    residentInitials: "AK",
    home: {
      currentBalance: "R 84.15",
      balanceSubtitle: "≈ 4 days at current usage rate",
      balanceTrendValue: "R 125",
      monthToDateKwh: "498",
      monthToDateSpend: "R 996 spend this cycle",
      usageTrendValue: "19%",
      alertTitle: "Prepaid balance critically low",
      alertDetail: "Your unit is likely to run out of prepaid electricity within the next 24-48 hours unless you top up.",
      alertMeta: "Emergency threshold crossed 40 minutes ago",
      insights: [
        "Consumption remains materially above the Rivergate average, with overnight load patterns suggesting a continuously running appliance.",
        "Your current cycle is on track to exceed last month by roughly R 320 unless usage reduces this week.",
      ],
    },
    usage: {
      dailyData: buildDailyData(11.7, 24, 12),
      projectedCycleCost: "R 2,340",
      projectedCycleSubtitle: "Based on 18-day average",
      projectedCycleTrendValue: "R 320",
      comparisonValue: "+ R 320",
      comparisonSubtitle: "You used 19% more electricity",
      comparisonTrendValue: "19%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "The sharpest spikes occurred after 20 March and align with the rise in overnight baseload, which may point to a geyser or pool-pump scheduling issue.",
      ],
    },
    meters: [
      {
        key: "electricity",
        label: "Electricity",
        meterId: "MEL-1045",
        stsVersion: "STS-1",
        lastRead: "40 minutes ago",
        status: "active",
        balance: "R 84.15",
        stale: true,
        utilityType: "electricity",
      },
      {
        key: "water",
        label: "Water",
        meterId: "MWL-1045",
        lastRead: "Yesterday",
        status: "offline",
        stale: true,
        utilityType: "water",
      },
      {
        key: "gas",
        label: "Gas",
        meterId: "MGS-1045",
        lastRead: "5 hours ago",
        status: "active",
        utilityType: "gas",
      },
    ],
    bills: {
      currentPeriodLabel: "March 2026",
      currentAmount: "R 2,786.00",
      dueLabel: "Due: 15 Apr 2026",
      lineItems: [
        { label: "Electricity", amount: "R 996.00", detail: "498 kWh" },
        { label: "Water", amount: "R 240.00", detail: "12 kL" },
        { label: "Gas", amount: "R 310.00", detail: "64 m3" },
        { label: "Levies", amount: "R 1,050.00" },
        { label: "VAT (15%)", amount: "R 190.00" },
      ],
      history: [
        { month: "March 2026", amount: "R 2,786", status: "Due" },
        { month: "February 2026", amount: "R 2,466", status: "Paid" },
        { month: "January 2026", amount: "R 2,404", status: "Paid" },
        { month: "December 2025", amount: "R 2,312", status: "Paid" },
        { month: "November 2025", amount: "R 2,288", status: "Paid" },
        { month: "October 2025", amount: "R 2,350", status: "Paid" },
      ],
    },
    support: {
      initialTickets: [
        {
          id: "TKT-032",
          title: "Repeated low balance alert",
          category: "Payment",
          opened: "26 Mar 2026",
          status: "In Progress",
          lastUpdate: "27 Mar — Payment reconciliation in progress",
        },
        {
          id: "TKT-029",
          title: "Water meter offline",
          category: "Technical",
          opened: "21 Mar 2026",
          status: "Open",
          lastUpdate: "24 Mar — Visit scheduled with field team",
        },
      ],
      phone: "0800 123 456",
      email: "support@pec.co.za",
    },
  },
};

export const residentialUnitIds = Object.keys(residentialUnits) as ResidentialUnitId[];

export const getActiveResidentialUnitId = () => activeResidentialUnitId;

export const setActiveResidentialUnitId = (unitId: ResidentialUnitId) => {
  if (unitId === activeResidentialUnitId) return;

  activeResidentialUnitId = unitId;
  emitChange();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getSelectedUnit = () => residentialUnits[activeResidentialUnitId];

export const useSelectedUnit = () =>
  useSyncExternalStore(subscribe, getSelectedUnit, getSelectedUnit);

export const useActiveResidentialUnitId = () =>
  useSyncExternalStore(subscribe, getActiveResidentialUnitId, getActiveResidentialUnitId);
