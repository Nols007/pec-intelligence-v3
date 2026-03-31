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
  unitLabel: string;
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
    utilityKpis: {
      water: {
        usageThisMonth: number;
        previousMonthUsage: number;
        ratePerUnit: number;
      };
      gas: {
        usageThisMonth: number;
        previousMonthUsage: number;
        ratePerUnit: number;
      };
    };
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
    utilityIntelligence: Array<{
      utilityType: "electricity" | "water" | "gas";
      label: string;
      sectionTitle: string;
      riskLevel: "Stable" | "Elevated" | "Risk" | "Leak Risk" | "Neutral";
      signal: string;
      trend: string;
      interpretation: string;
      costImpact: string;
      actionType:
        | "topup"
        | "optimise"
        | "support"
        | "view-electricity"
        | "view-water"
        | "view-gas";
      actionLabel: string;
      supportAction?: {
        category: string;
        issueType?: string;
        description: string;
      };
    }>;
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

const unit23UsageDailyData = [
  { day: 1, kWh: 8.7, cost: 17 },
  { day: 2, kWh: 9.1, cost: 18 },
  { day: 3, kWh: 8.9, cost: 18 },
  { day: 4, kWh: 9.4, cost: 19 },
  { day: 5, kWh: 10.2, cost: 20 },
  { day: 6, kWh: 9.8, cost: 20 },
  { day: 7, kWh: 10.1, cost: 20 },
  { day: 8, kWh: 12.6, cost: 25 },
  { day: 9, kWh: 9.7, cost: 19 },
  { day: 10, kWh: 9.4, cost: 19 },
  { day: 11, kWh: 9.8, cost: 20 },
  { day: 12, kWh: 10.5, cost: 21 },
  { day: 13, kWh: 10.1, cost: 20 },
  { day: 14, kWh: 13.4, cost: 27 },
  { day: 15, kWh: 14.1, cost: 28 },
  { day: 16, kWh: 11.2, cost: 22 },
  { day: 17, kWh: 9.9, cost: 20 },
  { day: 18, kWh: 10.3, cost: 21 },
  { day: 19, kWh: 9.6, cost: 19 },
  { day: 20, kWh: 9.4, cost: 19 },
  { day: 21, kWh: 10.0, cost: 20 },
  { day: 22, kWh: 12.8, cost: 26 },
  { day: 23, kWh: 10.4, cost: 21 },
  { day: 24, kWh: 9.8, cost: 20 },
  { day: 25, kWh: 9.5, cost: 19 },
  { day: 26, kWh: 10.2, cost: 20 },
  { day: 27, kWh: 12.1, cost: 24 },
  { day: 28, kWh: 10.8, cost: 22 },
  { day: 29, kWh: 9.7, cost: 19 },
  { day: 30, kWh: 10.1, cost: 20 },
];

let activeResidentialUnitId: ResidentialUnitId = "unit-12-greenfields";
const listeners = new Set<() => void>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const residentialUnits: Record<ResidentialUnitId, ResidentialSelectedUnit> = {
  "unit-23-greenfields": {
    id: "unit-23-greenfields",
    unitNumber: "23",
    propertyName: "Marais",
    unitLabel: "23 – Marais",
    displayName: "23 – Marais",
    address: "23 Greenfields Estate, Sandton, Johannesburg",
    residentName: "Marais",
    residentInitials: "MA",
    home: {
      currentBalance: "R 428.60",
      balanceSubtitle: "≈ 7 days remaining at the current usage pattern",
      balanceTrendValue: "R 95",
      monthToDateKwh: "286",
      monthToDateSpend: "R 572 spend for current billing cycle",
      usageTrendValue: "9%",
      alertTitle: "Night-time usage is draining your prepaid balance faster",
      alertDetail: "If the current pattern continues, your balance could run out in ~7 days. A top-up now will help you avoid a late-week interruption.",
      alertMeta: "Overnight consumption has been elevated for the last 5 days",
      insights: [
        "What happened: a steady load is showing up between 01:00 and 04:00 even though daytime usage has stayed steady. Why it matters: that overnight pattern is pulling prepaid balance down faster than expected. What to do: schedule an inspection and check the geyser timer first. Benefit: catching it early should reduce avoidable spend and lower the risk of a surprise low-balance interruption.",
        "What happened: the unit is tracking modestly above the previous billing cycle rather than spiking sharply. Why it matters: that usually points to one appliance running at the wrong time, not a full change in household demand. What to do: use a small top-up for cover, then correct the overnight schedule. Benefit: you protect supply now and avoid carrying the extra cost through the rest of the current billing cycle.",
      ],
      utilityKpis: {
        water: {
          usageThisMonth: 9,
          previousMonthUsage: 8.6,
          ratePerUnit: 20,
        },
        gas: {
          usageThisMonth: 0,
          previousMonthUsage: 0,
          ratePerUnit: 0,
        },
      },
    },
    usage: {
      dailyData: unit23UsageDailyData,
      projectedCycleCost: "R 625",
      projectedCycleSubtitle: "Based on your current March run rate",
      projectedCycleTrendValue: "R 52",
      comparisonValue: "+ R 52",
      comparisonSubtitle: "About 9% higher vs previous billing cycle",
      comparisonTrendValue: "9%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "Most days are still close to your normal range, but a few heavier overnight days are pushing the month slightly above plan. That pattern usually happens when a geyser timer shifts or another appliance starts running longer after midnight.",
      ],
      utilityIntelligence: [
        {
          utilityType: "electricity",
          label: "Electricity",
          sectionTitle: "Electricity Intelligence",
          riskLevel: "Elevated",
          signal: "286 kWh",
          trend: "Overnight spikes are lifting daily usage",
          interpretation: "Electricity is slightly above plan because one overnight load is staying active longer than usual.",
          costImpact: "+R52 vs previous billing cycle if the current pattern holds.",
          actionType: "optimise",
          actionLabel: "Optimise Night Usage",
        },
        {
          utilityType: "water",
          label: "Water",
          sectionTitle: "Water Intelligence",
          riskLevel: "Stable",
          signal: "9 kL",
          trend: "Tracking within normal range",
          interpretation: "Water usage is within expected range for this home.",
          costImpact: "No cost impact expected.",
          actionType: "view-water",
          actionLabel: "Confirm Normal Usage",
        },
        {
          utilityType: "gas",
          label: "Gas",
          sectionTitle: "Gas Intelligence",
          riskLevel: "Neutral",
          signal: "No gas usage",
          trend: "No gas pattern to monitor",
          interpretation: "This home does not use gas.",
          costImpact: "No gas-related costs or risks apply.",
          actionType: "view-gas",
          actionLabel: "Confirm No Gas Usage",
        },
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
        balance: "R 428.60",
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
        { label: "Gas", amount: "—", detail: "No gas connection" },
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
    unitNumber: "12",
    propertyName: "Tokkie",
    unitLabel: "12 – Tokkie",
    displayName: "12 – Tokkie",
    address: "12 Greenfields Estate, Sandton, Johannesburg",
    residentName: "Tokkie",
    residentInitials: "TO",
    home: {
      currentBalance: "R 984.20",
      balanceSubtitle: "≈ 19 days remaining at the current usage pattern",
      balanceTrendValue: "R 120",
      monthToDateKwh: "254",
      monthToDateSpend: "R 508 spend for current billing cycle",
      usageTrendValue: "7%",
      alertTitle: "Unexpected overnight usage has increased this week's spend",
      alertDetail: "Your balance is still healthy, but the current pattern would reduce it to zero in ~19 days. A small top-up now gives you cover while the usage spike is checked.",
      alertMeta: "Night-time consumption has been above normal for 4 consecutive nights",
      insights: [
        "What happened: the increase is concentrated after midnight instead of across the full day. Why it matters: that usually means one timer-driven load is raising spend quietly in the background. What to do: check geyser reheating times or any overnight appliance schedule. Benefit: fixing one recurring night load can bring spend back in line without changing daytime habits.",
        "What happened: daytime demand has stayed close to normal, so the pattern looks operational rather than seasonal. Why it matters: the issue is likely specific and fixable, not a broad rise in household usage. What to do: request a quick inspection if the night profile stays elevated. Benefit: early action helps avoid a higher bill later in the cycle.",
      ],
      utilityKpis: {
        water: {
          usageThisMonth: 7,
          previousMonthUsage: 7.2,
          ratePerUnit: 20,
        },
        gas: {
          usageThisMonth: 0,
          previousMonthUsage: 0,
          ratePerUnit: 0,
        },
      },
    },
    usage: {
      dailyData: buildDailyData(5.4, 11, 7),
      projectedCycleCost: "R 1,140",
      projectedCycleSubtitle: "Based on 18-day average",
      projectedCycleTrendValue: "R 64",
      comparisonValue: "+ R 64",
      comparisonSubtitle: "6% higher vs previous billing cycle",
      comparisonTrendValue: "6%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "Mid-month consumption increased on weekends, which often suggests more daytime occupancy rather than equipment inefficiency.",
      ],
      utilityIntelligence: [
        {
          utilityType: "electricity",
          label: "Electricity",
          sectionTitle: "Electricity Intelligence",
          riskLevel: "Elevated",
          signal: "254 kWh",
          trend: "Small overnight uplift vs last week",
          interpretation: "Electricity remains mostly controlled, but a mild overnight pattern is starting to raise spend.",
          costImpact: "May add about R64 for current billing cycle if it continues.",
          actionType: "optimise",
          actionLabel: "Optimise Night Usage",
        },
        {
          utilityType: "water",
          label: "Water",
          sectionTitle: "Water Intelligence",
          riskLevel: "Stable",
          signal: "7 kL",
          trend: "Tracking within normal range",
          interpretation: "Water usage is within expected range for this home.",
          costImpact: "No cost impact expected.",
          actionType: "view-water",
          actionLabel: "Confirm Normal Usage",
        },
        {
          utilityType: "gas",
          label: "Gas",
          sectionTitle: "Gas Intelligence",
          riskLevel: "Neutral",
          signal: "No gas usage",
          trend: "No gas pattern to monitor",
          interpretation: "This home does not use gas.",
          costImpact: "No gas-related costs or risks apply.",
          actionType: "view-gas",
          actionLabel: "Confirm No Gas Usage",
        },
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
        balance: "R 984.20",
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
        { label: "Gas", amount: "—", detail: "No gas connection" },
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
    unitNumber: "45",
    propertyName: "Nico",
    unitLabel: "45 – Nico",
    displayName: "45 – Nico",
    address: "45 Rivergate Complex, Centurion, Pretoria",
    residentName: "Nico",
    residentInitials: "NI",
    home: {
      currentBalance: "R 268.90",
      balanceSubtitle: "≈ 5 days remaining at the current usage pattern",
      balanceTrendValue: "R 160",
      monthToDateKwh: "522",
      monthToDateSpend: "R 1,044 spend for current billing cycle",
      usageTrendValue: "16%",
      alertTitle: "Low prepaid balance with sustained after-hours consumption",
      alertDetail: "At the current rate, your balance could run out in ~5 days. Topping up now will keep the unit covered while the overnight load is investigated.",
      alertMeta: "After-hours consumption has stayed elevated since 24 Mar",
      insights: [
        "What happened: a persistent base load is running through the night instead of dropping back after evening demand. Why it matters: that kind of pattern can drain prepaid balance quickly and keep pushing the monthly run rate up. What to do: top up now, then inspect the geyser, pump, or underfloor heating schedule. Benefit: you avoid a near-term interruption and reduce the chance of another emergency top-up before month-end.",
        "What happened: this unit is already well above its usual monthly run rate. Why it matters: the longer the overnight load stays active, the more expensive it becomes to carry. What to do: prioritise the overnight circuit check before changing anything else in the home. Benefit: solving the root cause should stabilise both daily spend and supply cover.",
      ],
      utilityKpis: {
        water: {
          usageThisMonth: 12,
          previousMonthUsage: 10.1,
          ratePerUnit: 20,
        },
        gas: {
          usageThisMonth: 64,
          previousMonthUsage: 61,
          ratePerUnit: 4.85,
        },
      },
    },
    usage: {
      dailyData: buildDailyData(11.7, 24, 12),
      projectedCycleCost: "R 2,340",
      projectedCycleSubtitle: "Based on 18-day average",
      projectedCycleTrendValue: "R 320",
      comparisonValue: "+ R 320",
      comparisonSubtitle: "19% higher vs previous billing cycle",
      comparisonTrendValue: "19%",
      comparisonPeriod: "Feb 2026",
      insights: [
        "The sharpest spikes occurred after 20 March and align with the rise in overnight base load, which may point to a geyser or pool-pump scheduling issue.",
      ],
      utilityIntelligence: [
        {
          utilityType: "electricity",
          label: "Electricity",
          sectionTitle: "Electricity Intelligence",
          riskLevel: "Risk",
          signal: "522 kWh",
          trend: "Persistent overnight base load is staying elevated",
          interpretation: "Electricity is materially above normal and the after-hours load is now affecting supply cover.",
          costImpact: "+R320 vs previous billing cycle with a real low-balance risk before the current billing cycle ends.",
          actionType: "topup",
          actionLabel: "Top Up Now",
        },
        {
          utilityType: "water",
          label: "Water",
          sectionTitle: "Water Intelligence",
          riskLevel: "Leak Risk",
          signal: "12 kL",
          trend: "Continuous low-level overnight flow",
          interpretation: "Continuous low-level flow detected overnight.",
          costImpact: "+15-20% usage risk for current billing cycle.",
          actionType: "support",
          actionLabel: "Investigate Water",
          supportAction: {
            category: "Report Issue",
            issueType: "Meter issue",
            description: "Utility: Water. Issue: suspected leak risk. Continuous low-level overnight flow detected and water usage may rise by 15-20% during the current billing cycle. Please investigate for a leak or stuck valve.",
          },
        },
        {
          utilityType: "gas",
          label: "Gas",
          sectionTitle: "Gas Intelligence",
          riskLevel: "Stable",
          signal: "64 m3",
          trend: "Tracking within normal range",
          interpretation: "Gas usage is consistent with normal cooking and hot-water demand.",
          costImpact: "No cost impact expected.",
          actionType: "view-gas",
          actionLabel: "Review Gas Usage",
        },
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
        balance: "R 268.90",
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
