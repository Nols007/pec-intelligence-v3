export type UtilityType = "Electricity" | "Water" | "Gas";
export type MeterHealth = "Active" | "Warning" | "Critical";
export type BillingStatus = "Paid" | "Outstanding" | "Disputed";
export type UtilityMeasureUnit = "kWh" | "kL" | "GJ";

export interface UtilitySplit {
  Electricity: number;
  Water: number;
  Gas: number;
}

export interface SiteRow {
  name: string;
  status: string;
  totalMeters: number;
  activeMeters: number;
  utilitySplit: UtilitySplit;
  balanceAvg: string;
  consumption: string;
  openAlerts: number;
  lastRead: string;
}

export interface MeterRow {
  meterId: string;
  site: string;
  unit: string;
  type: UtilityType;
  stsVersion: string;
  lastRead: string;
  health: MeterHealth;
}

export interface PortfolioBillingRow {
  site: string;
  type: UtilityType;
  period: string;
  amountValue: number;
  previousCycleAmountValue: number;
  status: BillingStatus;
}

export interface PortfolioUtilityUsageRow {
  site: string;
  type: UtilityType;
  period: string;
  totalValue: number;
  previousCycleTotalValue: number;
  unit: UtilityMeasureUnit;
}

const baseSiteRows = [
  {
    name: "Sandton Office Park",
    status: "Active",
    balanceAvg: "R 86,000",
    consumption: "4,200 kWh",
    openAlerts: 4,
    lastRead: "34 days",
  },
  {
    name: "Centurion Mall",
    status: "Active",
    balanceAvg: "R 162,000",
    consumption: "6,400 kWh",
    openAlerts: 2,
    lastRead: "9 days",
  },
  {
    name: "Rosebank Heights",
    status: "Active",
    balanceAvg: "R 54,000",
    consumption: "1,800 kWh",
    openAlerts: 1,
    lastRead: "14 days",
  },
  {
    name: "Greenfields Complex",
    status: "Active",
    balanceAvg: "R 48,000",
    consumption: "2,100 kWh",
    openAlerts: 1,
    lastRead: "6h ago",
  },
  {
    name: "Parkview Estate",
    status: "Active",
    balanceAvg: "R 26,000",
    consumption: "980 kWh",
    openAlerts: 0,
    lastRead: "3h ago",
  },
] as const;

export const allMeters: MeterRow[] = [
  { meterId: "MEL-0042", site: "Sandton Office Park", unit: "Unit 7B", type: "Electricity", stsVersion: "STS-1", lastRead: "34 days", health: "Critical" },
  { meterId: "MEL-0043", site: "Sandton Office Park", unit: "Unit 8A", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MEL-0044", site: "Sandton Office Park", unit: "Unit 9C", type: "Electricity", stsVersion: "STS-2", lastRead: "1h ago", health: "Active" },
  { meterId: "MEL-0045", site: "Sandton Office Park", unit: "Unit 11A", type: "Electricity", stsVersion: "STS-1", lastRead: "7 days", health: "Warning" },
  { meterId: "MEL-0046", site: "Sandton Office Park", unit: "Unit 12B", type: "Electricity", stsVersion: "STS-1", lastRead: "5 days", health: "Warning" },
  { meterId: "MEL-0047", site: "Sandton Office Park", unit: "Unit 14D", type: "Electricity", stsVersion: "STS-2", lastRead: "5h ago", health: "Active" },
  { meterId: "MWL-0048", site: "Sandton Office Park", unit: "Unit 2C", type: "Water", stsVersion: "—", lastRead: "4h ago", health: "Active" },
  { meterId: "MWL-0049", site: "Sandton Office Park", unit: "Cooling Plant", type: "Water", stsVersion: "—", lastRead: "9h ago", health: "Active" },
  { meterId: "MWL-0050", site: "Sandton Office Park", unit: "Irrigation Feed", type: "Water", stsVersion: "—", lastRead: "18h ago", health: "Active" },
  { meterId: "MGA-0051", site: "Sandton Office Park", unit: "Food Court", type: "Gas", stsVersion: "—", lastRead: "6h ago", health: "Active" },

  { meterId: "MEL-0102", site: "Centurion Mall", unit: "Store 4", type: "Electricity", stsVersion: "STS-2", lastRead: "9 days", health: "Warning" },
  { meterId: "MEL-0103", site: "Centurion Mall", unit: "Store 12", type: "Electricity", stsVersion: "STS-2", lastRead: "1h ago", health: "Active" },
  { meterId: "MEL-0104", site: "Centurion Mall", unit: "Store 18", type: "Electricity", stsVersion: "STS-2", lastRead: "50 min ago", health: "Active" },
  { meterId: "MEL-0105", site: "Centurion Mall", unit: "Anchor A", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MEL-0106", site: "Centurion Mall", unit: "Anchor B", type: "Electricity", stsVersion: "STS-1", lastRead: "3 days", health: "Warning" },
  { meterId: "MEL-0107", site: "Centurion Mall", unit: "Food Court", type: "Electricity", stsVersion: "STS-2", lastRead: "90 min ago", health: "Active" },
  { meterId: "MEL-0108", site: "Centurion Mall", unit: "Common Area", type: "Electricity", stsVersion: "STS-2", lastRead: "45 min ago", health: "Active" },
  { meterId: "MWL-0095", site: "Centurion Mall", unit: "Store 8", type: "Water", stsVersion: "—", lastRead: "2h ago", health: "Active" },
  { meterId: "MWL-0110", site: "Centurion Mall", unit: "Washdown Feed", type: "Water", stsVersion: "—", lastRead: "4h ago", health: "Active" },
  { meterId: "MGA-0111", site: "Centurion Mall", unit: "Boiler Plant", type: "Gas", stsVersion: "—", lastRead: "5h ago", health: "Active" },

  { meterId: "MEL-0101", site: "Rosebank Heights", unit: "Unit 3A", type: "Electricity", stsVersion: "STS-1", lastRead: "14 days", health: "Warning" },
  { meterId: "MEL-0112", site: "Rosebank Heights", unit: "Unit 5B", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MEL-0113", site: "Rosebank Heights", unit: "Unit 6C", type: "Electricity", stsVersion: "STS-2", lastRead: "3h ago", health: "Active" },
  { meterId: "MEL-0114", site: "Rosebank Heights", unit: "Common Area", type: "Electricity", stsVersion: "STS-2", lastRead: "6h ago", health: "Active" },
  { meterId: "MWL-0115", site: "Rosebank Heights", unit: "Roof Tank", type: "Water", stsVersion: "—", lastRead: "8h ago", health: "Active" },
  { meterId: "MWL-0116", site: "Rosebank Heights", unit: "Unit 2", type: "Water", stsVersion: "—", lastRead: "5h ago", health: "Active" },
  { meterId: "MGA-0117", site: "Rosebank Heights", unit: "Restaurant", type: "Gas", stsVersion: "—", lastRead: "7h ago", health: "Active" },

  { meterId: "MEL-0118", site: "Greenfields Complex", unit: "Block A", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MEL-0119", site: "Greenfields Complex", unit: "Block B", type: "Electricity", stsVersion: "STS-2", lastRead: "3h ago", health: "Active" },
  { meterId: "MEL-0120", site: "Greenfields Complex", unit: "Block C", type: "Electricity", stsVersion: "STS-2", lastRead: "4h ago", health: "Active" },
  { meterId: "MEL-0121", site: "Greenfields Complex", unit: "Block D", type: "Electricity", stsVersion: "STS-2", lastRead: "6h ago", health: "Active" },
  { meterId: "MEL-0122", site: "Greenfields Complex", unit: "Block E", type: "Electricity", stsVersion: "STS-1", lastRead: "18h ago", health: "Warning" },
  { meterId: "MWL-0088", site: "Greenfields Complex", unit: "Unit 23", type: "Water", stsVersion: "—", lastRead: "6h ago", health: "Active" },
  { meterId: "MWL-0123", site: "Greenfields Complex", unit: "Irrigation Feed", type: "Water", stsVersion: "—", lastRead: "9h ago", health: "Active" },
  { meterId: "MGA-0124", site: "Greenfields Complex", unit: "Retail Kitchen", type: "Gas", stsVersion: "—", lastRead: "12h ago", health: "Active" },

  { meterId: "MEL-0125", site: "Parkview Estate", unit: "Unit 1", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MEL-0126", site: "Parkview Estate", unit: "Unit 3", type: "Electricity", stsVersion: "STS-2", lastRead: "3h ago", health: "Active" },
  { meterId: "MEL-0127", site: "Parkview Estate", unit: "Common Area", type: "Electricity", stsVersion: "STS-2", lastRead: "5h ago", health: "Active" },
  { meterId: "MWL-0091", site: "Parkview Estate", unit: "Unit 1A", type: "Water", stsVersion: "—", lastRead: "3h ago", health: "Active" },
  { meterId: "MGA-0003", site: "Parkview Estate", unit: "Unit 2B", type: "Gas", stsVersion: "—", lastRead: "12h ago", health: "Active" },
];

const buildUtilitySplit = (siteName: string): UtilitySplit =>
  allMeters
    .filter((meter) => meter.site === siteName)
    .reduce(
      (split, meter) => ({
        ...split,
        [meter.type]: split[meter.type] + 1,
      }),
      { Electricity: 0, Water: 0, Gas: 0 } as UtilitySplit,
    );

export const siteData: SiteRow[] = baseSiteRows.map((site) => {
  const siteMeters = allMeters.filter((meter) => meter.site === site.name);

  return {
    ...site,
    totalMeters: siteMeters.length,
    activeMeters: siteMeters.filter((meter) => meter.health === "Active").length,
    utilitySplit: buildUtilitySplit(site.name),
  };
});

export const portfolioSiteCount = siteData.length;
export const portfolioMeterCount = allMeters.length;

export const portfolioUtilityCounts = allMeters.reduce(
  (counts, meter) => ({
    ...counts,
    [meter.type]: counts[meter.type] + 1,
  }),
  { Electricity: 0, Water: 0, Gas: 0 } as UtilitySplit,
);

export const portfolioBillingRows: PortfolioBillingRow[] = [
  { site: "Sandton Office Park", type: "Electricity", period: "Jan 2026", amountValue: 117600, previousCycleAmountValue: 113200, status: "Paid" },
  { site: "Sandton Office Park", type: "Water", period: "Jan 2026", amountValue: 23700, previousCycleAmountValue: 22900, status: "Paid" },
  { site: "Sandton Office Park", type: "Gas", period: "Jan 2026", amountValue: 7900, previousCycleAmountValue: 7600, status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Jan 2026", amountValue: 181400, previousCycleAmountValue: 176000, status: "Paid" },
  { site: "Centurion Mall", type: "Water", period: "Jan 2026", amountValue: 42100, previousCycleAmountValue: 41000, status: "Paid" },
  { site: "Centurion Mall", type: "Gas", period: "Jan 2026", amountValue: 10900, previousCycleAmountValue: 10300, status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Jan 2026", amountValue: 49600, previousCycleAmountValue: 48500, status: "Paid" },
  { site: "Rosebank Heights", type: "Water", period: "Jan 2026", amountValue: 13200, previousCycleAmountValue: 12800, status: "Paid" },
  { site: "Rosebank Heights", type: "Gas", period: "Jan 2026", amountValue: 3700, previousCycleAmountValue: 3600, status: "Paid" },
  { site: "Greenfields Complex", type: "Electricity", period: "Jan 2026", amountValue: 57100, previousCycleAmountValue: 56000, status: "Paid" },
  { site: "Greenfields Complex", type: "Water", period: "Jan 2026", amountValue: 17900, previousCycleAmountValue: 17600, status: "Paid" },
  { site: "Greenfields Complex", type: "Gas", period: "Jan 2026", amountValue: 3300, previousCycleAmountValue: 3200, status: "Paid" },
  { site: "Parkview Estate", type: "Electricity", period: "Jan 2026", amountValue: 40900, previousCycleAmountValue: 39800, status: "Paid" },
  { site: "Parkview Estate", type: "Water", period: "Jan 2026", amountValue: 12100, previousCycleAmountValue: 11800, status: "Paid" },
  { site: "Parkview Estate", type: "Gas", period: "Jan 2026", amountValue: 5100, previousCycleAmountValue: 5000, status: "Paid" },

  { site: "Sandton Office Park", type: "Electricity", period: "Feb 2026", amountValue: 121700, previousCycleAmountValue: 117600, status: "Paid" },
  { site: "Sandton Office Park", type: "Water", period: "Feb 2026", amountValue: 24900, previousCycleAmountValue: 23700, status: "Paid" },
  { site: "Sandton Office Park", type: "Gas", period: "Feb 2026", amountValue: 8100, previousCycleAmountValue: 7900, status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Feb 2026", amountValue: 188200, previousCycleAmountValue: 181400, status: "Paid" },
  { site: "Centurion Mall", type: "Water", period: "Feb 2026", amountValue: 43500, previousCycleAmountValue: 42100, status: "Paid" },
  { site: "Centurion Mall", type: "Gas", period: "Feb 2026", amountValue: 11600, previousCycleAmountValue: 10900, status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Feb 2026", amountValue: 51200, previousCycleAmountValue: 49600, status: "Paid" },
  { site: "Rosebank Heights", type: "Water", period: "Feb 2026", amountValue: 13600, previousCycleAmountValue: 13200, status: "Paid" },
  { site: "Rosebank Heights", type: "Gas", period: "Feb 2026", amountValue: 3900, previousCycleAmountValue: 3700, status: "Paid" },
  { site: "Greenfields Complex", type: "Electricity", period: "Feb 2026", amountValue: 58900, previousCycleAmountValue: 57100, status: "Paid" },
  { site: "Greenfields Complex", type: "Water", period: "Feb 2026", amountValue: 18200, previousCycleAmountValue: 17900, status: "Paid" },
  { site: "Greenfields Complex", type: "Gas", period: "Feb 2026", amountValue: 3400, previousCycleAmountValue: 3300, status: "Paid" },
  { site: "Parkview Estate", type: "Electricity", period: "Feb 2026", amountValue: 40100, previousCycleAmountValue: 40900, status: "Paid" },
  { site: "Parkview Estate", type: "Water", period: "Feb 2026", amountValue: 11800, previousCycleAmountValue: 12100, status: "Paid" },
  { site: "Parkview Estate", type: "Gas", period: "Feb 2026", amountValue: 5200, previousCycleAmountValue: 5100, status: "Paid" },

  { site: "Sandton Office Park", type: "Electricity", period: "Mar 2026", amountValue: 128400, previousCycleAmountValue: 121700, status: "Outstanding" },
  { site: "Sandton Office Park", type: "Water", period: "Mar 2026", amountValue: 26300, previousCycleAmountValue: 24900, status: "Outstanding" },
  { site: "Sandton Office Park", type: "Gas", period: "Mar 2026", amountValue: 8700, previousCycleAmountValue: 8100, status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Mar 2026", amountValue: 194600, previousCycleAmountValue: 188200, status: "Outstanding" },
  { site: "Centurion Mall", type: "Water", period: "Mar 2026", amountValue: 46800, previousCycleAmountValue: 43500, status: "Paid" },
  { site: "Centurion Mall", type: "Gas", period: "Mar 2026", amountValue: 12400, previousCycleAmountValue: 11600, status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Mar 2026", amountValue: 54800, previousCycleAmountValue: 51200, status: "Disputed" },
  { site: "Rosebank Heights", type: "Water", period: "Mar 2026", amountValue: 14200, previousCycleAmountValue: 13600, status: "Paid" },
  { site: "Rosebank Heights", type: "Gas", period: "Mar 2026", amountValue: 4100, previousCycleAmountValue: 3900, status: "Paid" },
  { site: "Greenfields Complex", type: "Electricity", period: "Mar 2026", amountValue: 61200, previousCycleAmountValue: 58900, status: "Paid" },
  { site: "Greenfields Complex", type: "Water", period: "Mar 2026", amountValue: 17500, previousCycleAmountValue: 18200, status: "Paid" },
  { site: "Greenfields Complex", type: "Gas", period: "Mar 2026", amountValue: 3600, previousCycleAmountValue: 3400, status: "Paid" },
  { site: "Parkview Estate", type: "Electricity", period: "Mar 2026", amountValue: 38600, previousCycleAmountValue: 40100, status: "Paid" },
  { site: "Parkview Estate", type: "Water", period: "Mar 2026", amountValue: 11400, previousCycleAmountValue: 11800, status: "Paid" },
  { site: "Parkview Estate", type: "Gas", period: "Mar 2026", amountValue: 5400, previousCycleAmountValue: 5200, status: "Paid" },
];

export const portfolioUtilityUsageRows: PortfolioUtilityUsageRow[] = [
  { site: "Sandton Office Park", type: "Electricity", period: "Jan 2026", totalValue: 3720, previousCycleTotalValue: 3300, unit: "kWh" },
  { site: "Sandton Office Park", type: "Water", period: "Jan 2026", totalValue: 450, previousCycleTotalValue: 420, unit: "kL" },
  { site: "Sandton Office Park", type: "Gas", period: "Jan 2026", totalValue: 30, previousCycleTotalValue: 28, unit: "GJ" },
  { site: "Centurion Mall", type: "Electricity", period: "Jan 2026", totalValue: 5980, previousCycleTotalValue: 5600, unit: "kWh" },
  { site: "Centurion Mall", type: "Water", period: "Jan 2026", totalValue: 690, previousCycleTotalValue: 620, unit: "kL" },
  { site: "Centurion Mall", type: "Gas", period: "Jan 2026", totalValue: 85, previousCycleTotalValue: 78, unit: "GJ" },
  { site: "Rosebank Heights", type: "Electricity", period: "Jan 2026", totalValue: 1780, previousCycleTotalValue: 1720, unit: "kWh" },
  { site: "Rosebank Heights", type: "Water", period: "Jan 2026", totalValue: 255, previousCycleTotalValue: 240, unit: "kL" },
  { site: "Rosebank Heights", type: "Gas", period: "Jan 2026", totalValue: 13, previousCycleTotalValue: 12, unit: "GJ" },
  { site: "Greenfields Complex", type: "Electricity", period: "Jan 2026", totalValue: 2110, previousCycleTotalValue: 2050, unit: "kWh" },
  { site: "Greenfields Complex", type: "Water", period: "Jan 2026", totalValue: 340, previousCycleTotalValue: 360, unit: "kL" },
  { site: "Greenfields Complex", type: "Gas", period: "Jan 2026", totalValue: 10, previousCycleTotalValue: 9, unit: "GJ" },
  { site: "Parkview Estate", type: "Electricity", period: "Jan 2026", totalValue: 1080, previousCycleTotalValue: 1180, unit: "kWh" },
  { site: "Parkview Estate", type: "Water", period: "Jan 2026", totalValue: 146, previousCycleTotalValue: 150, unit: "kL" },
  { site: "Parkview Estate", type: "Gas", period: "Jan 2026", totalValue: 16, previousCycleTotalValue: 15, unit: "GJ" },

  { site: "Sandton Office Park", type: "Electricity", period: "Feb 2026", totalValue: 3890, previousCycleTotalValue: 3720, unit: "kWh" },
  { site: "Sandton Office Park", type: "Water", period: "Feb 2026", totalValue: 455, previousCycleTotalValue: 450, unit: "kL" },
  { site: "Sandton Office Park", type: "Gas", period: "Feb 2026", totalValue: 31, previousCycleTotalValue: 30, unit: "GJ" },
  { site: "Centurion Mall", type: "Electricity", period: "Feb 2026", totalValue: 5980, previousCycleTotalValue: 5980, unit: "kWh" },
  { site: "Centurion Mall", type: "Water", period: "Feb 2026", totalValue: 700, previousCycleTotalValue: 690, unit: "kL" },
  { site: "Centurion Mall", type: "Gas", period: "Feb 2026", totalValue: 88, previousCycleTotalValue: 85, unit: "GJ" },
  { site: "Rosebank Heights", type: "Electricity", period: "Feb 2026", totalValue: 1780, previousCycleTotalValue: 1780, unit: "kWh" },
  { site: "Rosebank Heights", type: "Water", period: "Feb 2026", totalValue: 272, previousCycleTotalValue: 255, unit: "kL" },
  { site: "Rosebank Heights", type: "Gas", period: "Feb 2026", totalValue: 13, previousCycleTotalValue: 13, unit: "GJ" },
  { site: "Greenfields Complex", type: "Electricity", period: "Feb 2026", totalValue: 2240, previousCycleTotalValue: 2110, unit: "kWh" },
  { site: "Greenfields Complex", type: "Water", period: "Feb 2026", totalValue: 338, previousCycleTotalValue: 340, unit: "kL" },
  { site: "Greenfields Complex", type: "Gas", period: "Feb 2026", totalValue: 10, previousCycleTotalValue: 10, unit: "GJ" },
  { site: "Parkview Estate", type: "Electricity", period: "Feb 2026", totalValue: 1060, previousCycleTotalValue: 1080, unit: "kWh" },
  { site: "Parkview Estate", type: "Water", period: "Feb 2026", totalValue: 146, previousCycleTotalValue: 146, unit: "kL" },
  { site: "Parkview Estate", type: "Gas", period: "Feb 2026", totalValue: 17, previousCycleTotalValue: 16, unit: "GJ" },

  { site: "Sandton Office Park", type: "Electricity", period: "Mar 2026", totalValue: 4200, previousCycleTotalValue: 3890, unit: "kWh" },
  { site: "Sandton Office Park", type: "Water", period: "Mar 2026", totalValue: 490, previousCycleTotalValue: 455, unit: "kL" },
  { site: "Sandton Office Park", type: "Gas", period: "Mar 2026", totalValue: 34, previousCycleTotalValue: 31, unit: "GJ" },
  { site: "Centurion Mall", type: "Electricity", period: "Mar 2026", totalValue: 6400, previousCycleTotalValue: 5980, unit: "kWh" },
  { site: "Centurion Mall", type: "Water", period: "Mar 2026", totalValue: 760, previousCycleTotalValue: 700, unit: "kL" },
  { site: "Centurion Mall", type: "Gas", period: "Mar 2026", totalValue: 96, previousCycleTotalValue: 88, unit: "GJ" },
  { site: "Rosebank Heights", type: "Electricity", period: "Mar 2026", totalValue: 1800, previousCycleTotalValue: 1780, unit: "kWh" },
  { site: "Rosebank Heights", type: "Water", period: "Mar 2026", totalValue: 280, previousCycleTotalValue: 272, unit: "kL" },
  { site: "Rosebank Heights", type: "Gas", period: "Mar 2026", totalValue: 14, previousCycleTotalValue: 13, unit: "GJ" },
  { site: "Greenfields Complex", type: "Electricity", period: "Mar 2026", totalValue: 2100, previousCycleTotalValue: 2240, unit: "kWh" },
  { site: "Greenfields Complex", type: "Water", period: "Mar 2026", totalValue: 310, previousCycleTotalValue: 338, unit: "kL" },
  { site: "Greenfields Complex", type: "Gas", period: "Mar 2026", totalValue: 11, previousCycleTotalValue: 10, unit: "GJ" },
  { site: "Parkview Estate", type: "Electricity", period: "Mar 2026", totalValue: 980, previousCycleTotalValue: 1060, unit: "kWh" },
  { site: "Parkview Estate", type: "Water", period: "Mar 2026", totalValue: 140, previousCycleTotalValue: 146, unit: "kL" },
  { site: "Parkview Estate", type: "Gas", period: "Mar 2026", totalValue: 18, previousCycleTotalValue: 17, unit: "GJ" },
];

export const getUtilitySplitLabel = (utilitySplit: UtilitySplit) =>
  `${utilitySplit.Electricity} Elec • ${utilitySplit.Water} Water • ${utilitySplit.Gas} Gas`;

export const getSiteUtilitySplitLabel = (siteName: string) => {
  const site = siteData.find((row) => row.name === siteName);
  return site ? getUtilitySplitLabel(site.utilitySplit) : "0 Elec • 0 Water • 0 Gas";
};
