import { allMeters, siteData, type MeterRow, type SiteRow } from "@/pages/portfolio/siteData";

export type SiteTrend = "Rising Risk" | "Stable" | "Improving";

export interface PortfolioSiteIntelligence extends SiteRow {
  trend: SiteTrend;
  riskScore: number;
  worstReadHours: number;
  worstReadLabel: string;
  criticalMeters: number;
  warningMeters: number;
  alertsIncreasing: boolean;
  aboveBaseline: boolean;
  predictions: string[];
}

export interface PortfolioIntelligenceSnapshot {
  sites: PortfolioSiteIntelligence[];
  highestRiskSite: PortfolioSiteIntelligence;
  baselineConsumption: number;
}

const HOURS_PER_DAY = 24;

export const parseLastReadToHours = (lastRead: string) => {
  const value = parseInt(lastRead, 10);
  if (Number.isNaN(value)) return 0;

  if (lastRead.includes("day")) return value * HOURS_PER_DAY;
  if (lastRead.includes("min")) return value / 60;
  return value;
};

const parseConsumption = (consumption: string) => Number(consumption.replace(/[^\d.]/g, ""));

const deriveTrend = ({
  openAlerts,
  worstReadHours,
  criticalMeters,
  warningMeters,
  aboveBaseline,
}: {
  openAlerts: number;
  worstReadHours: number;
  criticalMeters: number;
  warningMeters: number;
  aboveBaseline: boolean;
}): SiteTrend => {
  if (worstReadHours > 20 * HOURS_PER_DAY || openAlerts >= 2 || criticalMeters > 0 || aboveBaseline) {
    return "Rising Risk";
  }

  if (openAlerts === 0 && criticalMeters === 0 && warningMeters === 0 && !aboveBaseline) {
    return "Improving";
  }

  return "Stable";
};

export const buildPortfolioIntelligence = (
  sites: SiteRow[] = siteData,
  meters: MeterRow[] = allMeters,
): PortfolioIntelligenceSnapshot => {
  const baselineConsumption = sites.reduce((sum, site) => sum + parseConsumption(site.consumption), 0) / sites.length;

  const enrichedSites = sites.map((site) => {
    const siteMeters = meters.filter((meter) => meter.site === site.name);
    const worstMeter = siteMeters.reduce(
      (currentWorst, meter) =>
        parseLastReadToHours(meter.lastRead) > parseLastReadToHours(currentWorst.lastRead) ? meter : currentWorst,
      { lastRead: site.lastRead } as Pick<MeterRow, "lastRead">,
    );

    const worstReadHours = parseLastReadToHours(worstMeter.lastRead);
    const criticalMeters = siteMeters.filter((meter) => meter.health === "Critical").length;
    const warningMeters = siteMeters.filter((meter) => meter.health === "Warning").length;
    const alertsIncreasing = site.openAlerts >= 2;
    const aboveBaseline = parseConsumption(site.consumption) > baselineConsumption;
    const predictions = [
      worstReadHours > 20 * HOURS_PER_DAY ? "Likely to become critical" : null,
      alertsIncreasing ? "Risk trending upward" : null,
      aboveBaseline ? "Above baseline trend" : null,
    ].filter(Boolean) as string[];

    return {
      ...site,
      trend: deriveTrend({
        openAlerts: site.openAlerts,
        worstReadHours,
        criticalMeters,
        warningMeters,
        aboveBaseline,
      }),
      riskScore: site.openAlerts * 18 + worstReadHours / HOURS_PER_DAY + criticalMeters * 30 + warningMeters * 12,
      worstReadHours,
      worstReadLabel: worstMeter.lastRead,
      criticalMeters,
      warningMeters,
      alertsIncreasing,
      aboveBaseline,
      predictions,
    };
  });

  const highestRiskSite = [...enrichedSites].sort((a, b) => b.riskScore - a.riskScore)[0];

  return {
    sites: enrichedSites,
    highestRiskSite,
    baselineConsumption,
  };
};
