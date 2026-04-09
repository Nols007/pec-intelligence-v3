import { useMemo } from "react";
import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ArrowRight, Flame, Waves, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  getPortfolioBillingCyclePeriods,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import {
  buildPortfolioIntelligence,
  type PortfolioSiteIntelligence,
  type SiteTrend,
} from "@/pages/portfolio/intelligence";
import {
  portfolioUtilityUsageRows,
  type UtilityMeasureUnit,
  type UtilityType,
} from "@/pages/portfolio/siteData";

const trendBadgeClassNames: Record<SiteTrend, string> = {
  "Rising Risk": "bg-status-warning/10 text-status-warning border-status-warning/25",
  Stable: "bg-surface-overlay text-text-token-secondary border-surface-border",
  Improving: "bg-status-success/10 text-status-success border-status-success/25",
};

const joinItems = (items: string[]) => {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
};

const utilityTypes: UtilityType[] = ["Electricity", "Water", "Gas"];

const utilityShortLabels: Record<UtilityType, string> = {
  Electricity: "Elec",
  Water: "Water",
  Gas: "Gas",
};

const utilityIdentity = {
  Electricity: {
    icon: Zap,
    accentLine: "bg-gradient-to-r from-transparent via-amber-300/55 to-transparent",
    iconShell: "border-amber-200/22 bg-amber-300/10",
    iconColor: "text-amber-200/85",
    dot: "bg-amber-300/75",
  },
  Water: {
    icon: Waves,
    accentLine: "bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent",
    iconShell: "border-cyan-200/22 bg-cyan-300/10",
    iconColor: "text-cyan-200/80",
    dot: "bg-cyan-300/70",
  },
  Gas: {
    icon: Flame,
    accentLine: "bg-gradient-to-r from-transparent via-slate-300/45 to-transparent",
    iconShell: "border-slate-200/18 bg-slate-300/10",
    iconColor: "text-slate-200/75",
    dot: "bg-slate-300/65",
  },
};

interface UtilitySummaryValue {
  totalValue: number;
  unit: UtilityMeasureUnit;
}

interface DashboardSiteRow extends PortfolioSiteIntelligence {
  utilitySummary: Record<UtilityType, UtilitySummaryValue>;
}

interface PortfolioUtilityOverview {
  type: UtilityType;
  totalValue: number;
  comparisonValue: number;
  varianceValue: number;
  variancePercent: number;
  unit: UtilityMeasureUnit;
  leadingSite: string;
}

const formatUtilityValue = (value: number, unit: UtilityMeasureUnit) =>
  `${value.toLocaleString("en-ZA")} ${unit}`;

const formatVariancePercent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

const getUtilityOverviewNote = (type: UtilityType, leadingSite: string) => {
  if (type === "Electricity") {
    return `${leadingSite} leads electricity load in the selected scope.`;
  }

  if (type === "Water") {
    return `${leadingSite} carries the highest water demand in scope.`;
  }

  return `${leadingSite} carries the largest gas load in scope.`;
};

const PortfolioDashboard = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const billingCycle = usePortfolioBillingCycle();
  const intelligence = buildPortfolioIntelligence();
  const visiblePeriods = useMemo(
    () => getPortfolioBillingCyclePeriods(billingCycle),
    [billingCycle],
  );
  const prioritySite = intelligence.highestRiskSite;
  const prioritySiteName = prioritySite.name;
  const prioritySitePath = `/portfolio/sites/${encodeURIComponent(prioritySiteName)}`;
  const highestExposureSite = intelligence.sites.find((site) => site.name === "Centurion Mall") ?? intelligence.sites[0];
  const prioritizedSites = [...intelligence.sites].sort((a, b) => b.riskScore - a.riskScore);
  const totalAlerts = intelligence.sites.reduce((sum, site) => sum + site.openAlerts, 0);
  const portfolioUtilityOverview = useMemo<PortfolioUtilityOverview[]>(
    () =>
      utilityTypes.map((type) => {
        const rows = portfolioUtilityUsageRows.filter(
          (row) => row.type === type && visiblePeriods.includes(row.period),
        );
        const totalValue = rows.reduce((sum, row) => sum + row.totalValue, 0);
        const comparisonValue = rows.reduce((sum, row) => sum + row.previousCycleTotalValue, 0);
        const varianceValue = totalValue - comparisonValue;
        const variancePercent = comparisonValue > 0 ? (varianceValue / comparisonValue) * 100 : 0;
        const siteTotals = rows.reduce<Record<string, number>>((totals, row) => {
          totals[row.site] = (totals[row.site] ?? 0) + row.totalValue;
          return totals;
        }, {});
        const leadingSite =
          Object.entries(siteTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Portfolio";

        return {
          type,
          totalValue,
          comparisonValue,
          varianceValue,
          variancePercent,
          unit: rows[0]?.unit ?? "kWh",
          leadingSite,
        };
      }),
    [visiblePeriods],
  );
  const siteUtilitySummary = useMemo(() => {
    const summaryMap = new Map<string, Record<UtilityType, UtilitySummaryValue>>();

    intelligence.sites.forEach((site) => {
      summaryMap.set(site.name, {
        Electricity: { totalValue: 0, unit: "kWh" },
        Water: { totalValue: 0, unit: "kL" },
        Gas: { totalValue: 0, unit: "GJ" },
      });
    });

    portfolioUtilityUsageRows
      .filter((row) => visiblePeriods.includes(row.period))
      .forEach((row) => {
        const currentSiteSummary = summaryMap.get(row.site);

        if (!currentSiteSummary) return;

        currentSiteSummary[row.type] = {
          totalValue: currentSiteSummary[row.type].totalValue + row.totalValue,
          unit: row.unit,
        };
      });

    return summaryMap;
  }, [intelligence.sites, visiblePeriods]);
  const dashboardSites = useMemo<DashboardSiteRow[]>(
    () =>
      prioritizedSites.map((site) => ({
        ...site,
        utilitySummary:
          siteUtilitySummary.get(site.name) ?? {
            Electricity: { totalValue: 0, unit: "kWh" },
            Water: { totalValue: 0, unit: "kL" },
            Gas: { totalValue: 0, unit: "GJ" },
          },
      })),
    [prioritizedSites, siteUtilitySummary],
  );
  const electricityOverview =
    portfolioUtilityOverview.find((item) => item.type === "Electricity") ?? portfolioUtilityOverview[0];
  const waterOverview =
    portfolioUtilityOverview.find((item) => item.type === "Water") ?? portfolioUtilityOverview[1];
  const gasOverview =
    portfolioUtilityOverview.find((item) => item.type === "Gas") ?? portfolioUtilityOverview[2];
  const whatChanged = `${electricityOverview.type} remains the largest portfolio utility load, while water demand is most visible at ${waterOverview.leadingSite}. Gas remains a smaller supporting load, with ${gasOverview.leadingSite} carrying the largest gas volume.`;
  const whatMattersNow = `${prioritySiteName} remains the leading operational risk site. ${highestExposureSite.name} carries the highest avg balance exposure at ${highestExposureSite.balanceAvg}. Electricity and water currently drive the clearest portfolio follow-up pressure.`;
  const nextStepSignals = [
    `${prioritySite.openAlerts} open alerts`,
    `${prioritySite.worstReadLabel} stale read`,
    ...(prioritySite.criticalMeters > 0
      ? [`${prioritySite.criticalMeters} critical meter${prioritySite.criticalMeters === 1 ? "" : "s"}`]
      : []),
    ...(prioritySite.warningMeters > 0
      ? [`${prioritySite.warningMeters} legacy meter risk${prioritySite.warningMeters === 1 ? "" : "s"}`]
      : []),
  ].filter(Boolean) as string[];
  const nextStepDetail = `Operational risk driven by ${joinItems(nextStepSignals)}.`;
  const sitesActiveTrendLabel = isMobile ? "Stable in scope" : "Stable across active scope";
  const collectionRateTrendLabel = isMobile ? "Up 0.8% vs prior" : "Up 0.8% vs prior scope";
  const alertsTrendLabel = isMobile ? "2 new in queue" : "2 new in active queue";
  const efficiencyTrendLabel = isMobile ? "Mixed in scope" : "Mixed across active scope";

  const siteColumns: DataTableColumn<DashboardSiteRow>[] = [
    {
      key: "name",
      header: "SITE",
      sortable: true,
      render: (row) => <span className="font-medium text-text-token-primary">{row.name}</span>,
    },
    {
      key: "status", header: "STATUS", align: "center", render: (row) => (
        <Badge className={row.status === "Active"
          ? "bg-status-success/15 text-status-success border-status-success/30"
          : "bg-status-warning/15 text-status-warning border-status-warning/30"
        }>{row.status}</Badge>
      ),
    },
    { key: "totalMeters", header: "METER COUNT", sortable: true, align: "center" },
    { key: "balanceAvg", header: "AVG BALANCE EXPOSURE", sortable: true, align: "center" },
    {
      key: "utilitySummary",
      header: "UTILITY SUMMARY",
      render: (row) => (
        <div className="min-w-[11rem] space-y-2">
          {utilityTypes.map((type) => {
            const identity = utilityIdentity[type];
            const UtilityIcon = identity.icon;

            return (
              <div key={type} className="flex items-center justify-between gap-4 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${identity.iconShell}`}
                  >
                    <UtilityIcon className={`h-3 w-3 ${identity.iconColor}`} />
                  </span>
                  <span className="text-[0.72rem] uppercase tracking-[0.08em] text-text-token-secondary">
                    {utilityShortLabels[type]}
                  </span>
                </div>
                <span className="whitespace-nowrap text-right font-medium text-text-token-primary">
                  {formatUtilityValue(
                    row.utilitySummary[type].totalValue,
                    row.utilitySummary[type].unit,
                  )}
                </span>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      key: "openAlerts", header: "OPEN ALERTS", sortable: true, align: "center", render: (row) => (
        <span className={row.openAlerts > 0 ? "inline-flex items-center gap-1 text-status-warning font-medium" : "text-text-token-secondary"}>
          {row.openAlerts > 0 && <AlertTriangle className="w-3 h-3" />}
          {row.openAlerts}
        </span>
      ),
    },
    {
      key: "trend",
      header: "TREND",
      sortable: true,
      align: "center",
      render: (row) => (
        <Badge className={`${trendBadgeClassNames[row.trend]} text-[0.65rem]`}>
          {row.trend}
        </Badge>
      ),
    },
    { key: "lastRead", header: "LAST READ", align: "center" },
  ];

  return (
    <div className="space-y-6 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:pb-0">
      <PortfolioBillingCycleContext />
      <FPageLayout
      kpiRow={<>
        <KPICard
          label="Sites Active"
          value={String(intelligence.sites.length)}
          trendDirection="flat"
          trendValue="0"
          trendPeriod="selected billing scope"
          trendLabel={sitesActiveTrendLabel}
        />
        <KPICard
          label="Collection Rate"
          value="92.6%"
          trendDirection="up"
          trendValue="0.8%"
          trendPeriod="prior scope"
          trendLabel={collectionRateTrendLabel}
          trendTone="positive"
          variant="success"
        />
        <KPICard
          label="Active Alerts"
          value={String(totalAlerts)}
          trendDirection="up"
          trendValue="2"
          trendPeriod="current operational queue"
          trendLabel={alertsTrendLabel}
          trendTone="warning"
          variant="warning"
        />
        <KPICard
          label="Operational Efficiency"
          value="69"
          subtitle="Portfolio trend mixed"
          trendDirection="flat"
          trendValue="0 pts"
          trendPeriod="selected billing scope"
          trendLabel={efficiencyTrendLabel}
          trendTone="neutral"
        />
      </>}
      primaryContent={
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {portfolioUtilityOverview.map((item) => {
              const identity = utilityIdentity[item.type];
              const UtilityIcon = identity.icon;

              return (
                <Card
                  key={item.type}
                  className="relative overflow-hidden border-surface-border bg-surface-raised/72 p-card-pad shadow-none"
                >
                  <div className={`absolute inset-x-4 top-0 h-px ${identity.accentLine}`} />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3.5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${identity.iconShell}`}
                        >
                          <UtilityIcon className={`h-3.5 w-3.5 ${identity.iconColor}`} />
                        </span>
                        <p className="text-sm font-medium text-text-token-primary">{item.type}</p>
                      </div>
                      <p className="text-[1.2rem] font-semibold tracking-tight text-text-token-primary">
                        {formatUtilityValue(item.totalValue, item.unit)}
                      </p>
                    </div>
                    <div className="self-start rounded-full border border-surface-border/90 bg-surface-overlay/88 px-3 py-1 text-xs text-text-token-secondary sm:shrink-0">
                      <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${identity.dot}`} />
                      {formatVariancePercent(item.variancePercent)} vs prior scope
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-5 text-text-token-secondary">
                    {getUtilityOverviewNote(item.type, item.leadingSite)}
                  </p>
                </Card>
              );
            })}
          </div>

          <div className="space-y-2">
            <p className="text-micro text-text-token-disabled">Portfolio Table</p>
            <h2 className="text-heading">Portfolio Scan</h2>
            <p className="max-w-3xl text-small leading-6 text-text-token-secondary">
              Meter Count shows total site meters. Utility Summary shows current-scope totals. Exposure and Open Alerts show overall site position.
            </p>
          </div>
          <div className="space-y-3 md:hidden">
            {dashboardSites.map((site) => (
              <Card
                key={site.name}
                className="border-surface-border bg-surface-raised/88 p-4 shadow-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-text-token-primary">{site.name}</p>
                  <Badge
                    className={
                      site.status === "Active"
                        ? "bg-status-success/15 text-status-success border-status-success/30 text-[0.65rem]"
                        : "bg-status-warning/15 text-status-warning border-status-warning/30 text-[0.65rem]"
                    }
                  >
                    {site.status}
                  </Badge>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Meter Count</p>
                    <p className="text-sm font-medium text-text-token-primary">{site.totalMeters}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Avg Balance Exposure</p>
                    <p className="text-sm font-medium text-text-token-primary">{site.balanceAvg}</p>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-surface-border/70 bg-surface-overlay/55 p-3">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Utility Summary</p>
                  <div className="mt-2 space-y-2">
                    {utilityTypes.map((type) => {
                      const identity = utilityIdentity[type];
                      const UtilityIcon = identity.icon;

                      return (
                        <div key={type} className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${identity.iconShell}`}
                            >
                              <UtilityIcon className={`h-3 w-3 ${identity.iconColor}`} />
                            </span>
                            <span className="text-[0.72rem] uppercase tracking-[0.08em] text-text-token-secondary">
                              {utilityShortLabels[type]}
                            </span>
                          </div>
                          <span className="whitespace-nowrap text-right font-medium text-text-token-primary">
                            {formatUtilityValue(
                              site.utilitySummary[type].totalValue,
                              site.utilitySummary[type].unit,
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Open Alerts</p>
                    <p className={site.openAlerts > 0 ? "inline-flex items-center gap-1 text-sm font-medium text-status-warning" : "text-sm text-text-token-secondary"}>
                      {site.openAlerts > 0 && <AlertTriangle className="h-3 w-3" />}
                      {site.openAlerts}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Trend</p>
                    <Badge className={`${trendBadgeClassNames[site.trend]} text-[0.65rem]`}>{site.trend}</Badge>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Last Read</p>
                  <p className="text-sm text-text-token-secondary">{site.lastRead}</p>
                </div>
              </Card>
            ))}
          </div>

          <div className="hidden md:block">
            <DataTable
              columns={siteColumns}
              data={dashboardSites}
            />
          </div>
        </div>
      }
      insightPanel={
        <InsightCard
          title="Executive Summary"
          narratives={["Portfolio manager briefing"]}
          showRegenerate={false}
          sections={[
            {
              title: "WHAT CHANGED",
              detail: whatChanged,
            },
            {
              title: "WHAT MATTERS NOW",
              detail: whatMattersNow,
            },
            {
              title: "WHAT TO DO NEXT",
              detail: `${prioritySiteName} remains the immediate operational focus. Then validate ${highestExposureSite.name} electricity and water movement within the selected billing scope to confirm whether the uplift is operational or billing-led.`,
            },
          ]}
          className="border border-surface-border/70 bg-surface-overlay/45 shadow-none"
          paddingClassName="px-5 py-4"
          sectionsClassName="space-y-5"
          sectionClassName="space-y-1.5"
          sectionTitleClassName="text-[0.68rem] uppercase tracking-[0.16em] text-text-token-disabled"
          sectionDetailClassName="mt-0 text-sm leading-6 text-text-token-secondary"
        />
      }
      detailSection={
        <div className="space-y-5">
          <Card className="border-surface-border bg-surface-overlay/70 p-4 shadow-none">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-micro text-text-token-disabled">NEXT STEP</p>
                <p className="mt-1 text-base font-medium text-text-token-primary">Prioritise {prioritySiteName}</p>
                <p className="mt-1 text-small text-text-token-secondary">
                  {nextStepDetail}
                </p>
              </div>
              <Button
                size="sm"
                variant="default"
                onClick={() => navigate(prioritySitePath)}
                className="bg-accent-brand text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:bg-accent-brand/90 hover:text-white"
              >
                Open Priority Site
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-micro text-text-token-disabled">RECENT ALERTS</p>
              <p className="text-xs text-text-token-disabled">Top 2 by urgency</p>
            </div>
            <AlertItem
              severity="critical"
              title="Sandton Office Park offline meter"
              detail="Unit 7B · MEL-0042 · critical stale read for 34 days"
              meta="Immediate operational review required"
              className="border border-status-critical/20 bg-status-critical/5 p-4"
            />
            <AlertItem
              severity="warning"
              title="Centurion Mall multi-utility demand pressure"
              detail="Electricity remains above internal baseline while water demand continues to lift"
              meta="Highest commercial exposure in the active billing scope"
              className="border border-status-warning/20 bg-status-warning/10 p-4"
            />
          </div>
        </div>
      }
      />
    </div>
  );
};

export default PortfolioDashboard;
