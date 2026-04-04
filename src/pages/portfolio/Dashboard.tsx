import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { buildPortfolioIntelligence, type SiteTrend } from "@/pages/portfolio/intelligence";

const trendBadgeClassNames: Record<SiteTrend, string> = {
  "Rising Risk": "bg-status-warning/10 text-status-warning border-status-warning/25",
  Stable: "bg-surface-overlay text-text-token-secondary border-surface-border",
  Improving: "bg-status-success/10 text-status-success border-status-success/25",
};

const joinItems = (items: string[]) => {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
};

const parseBalanceAmount = (value: string) => Number(value.replace(/[^\d]/g, ""));
const buildBillingPath = (siteName: string) => `/portfolio/billing?site=${encodeURIComponent(siteName)}`;

const PortfolioDashboard = () => {
  const navigate = useNavigate();
  const intelligence = buildPortfolioIntelligence();
  const prioritySite = intelligence.highestRiskSite;
  const prioritySiteName = prioritySite.name;
  const prioritySitePath = `/portfolio/sites/${encodeURIComponent(prioritySiteName)}`;
  const improvingSite = intelligence.sites.find((site) => site.trend === "Improving");
  const highestExposureSite = intelligence.sites.reduce((currentHighest, site) =>
    parseBalanceAmount(site.balanceAvg) > parseBalanceAmount(currentHighest.balanceAvg) ? site : currentHighest,
  );
  const prioritizedSites = [...intelligence.sites].sort((a, b) => b.riskScore - a.riskScore);
  const billingPath = buildBillingPath(highestExposureSite.name);
  const likelyCritical = prioritySite.predictions.includes("Likely to become critical");
  const riskTrendingUp = prioritySite.predictions.includes("Risk trending upward");
  const priorityFollowThrough = prioritySite.warningMeters > 0
    ? `${prioritySite.warningMeters} legacy meter risk${prioritySite.warningMeters === 1 ? "" : "s"}`
    : `${prioritySite.criticalMeters} critical meter issue${prioritySite.criticalMeters === 1 ? "" : "s"}`;
  const whatChanged = improvingSite
    ? `${prioritySiteName} now carries ${prioritySite.openAlerts} open alerts and the longest stale read in the portfolio. ${improvingSite.name} remains the lowest current portfolio risk.`
    : `${prioritySiteName} now carries ${prioritySite.openAlerts} open alerts and the longest stale read in the portfolio.`;
  const whatWillHappenPrimary = prioritySite.criticalMeters > 0
    ? `${prioritySiteName} will remain the main operational risk until the ${prioritySite.worstReadLabel} stale read and ${priorityFollowThrough} are resolved.`
    : likelyCritical
      ? `${prioritySiteName} is likely to move into critical status if the ${prioritySite.worstReadLabel} stale read persists.`
      : riskTrendingUp
        ? `Risk at ${prioritySiteName} is trending upward on a ${prioritySite.openAlerts}-alert load.`
        : `${prioritySiteName} is expected to remain stable in the near term.`;
  const whatWillHappenSecondary = highestExposureSite.name !== prioritySiteName && highestExposureSite.aboveBaseline
    ? `${highestExposureSite.name} continues to hold the highest avg balance at ${highestExposureSite.balanceAvg}, keeping billing exposure elevated.`
    : "";
  const nextStepSignals = [
    `${prioritySite.openAlerts} open alerts`,
    `${prioritySite.worstReadLabel} stale read`,
    prioritySite.criticalMeters > 0
      ? `${prioritySite.criticalMeters} critical meter${prioritySite.criticalMeters === 1 ? "" : "s"}`
      : prioritySite.warningMeters > 0
      ? `${prioritySite.warningMeters} warning meter${prioritySite.warningMeters === 1 ? "" : "s"}`
        : "above baseline consumption",
  ].filter(Boolean) as string[];
  const nextStepDetail = `Operational risk driven by ${joinItems(nextStepSignals)}.`;

  const siteColumns: DataTableColumn<(typeof intelligence.sites)[number]>[] = [
    {
      key: "name",
      header: "SITE",
      sortable: true,
      render: (row) => (
        <button
          onClick={() => navigate(`/portfolio/sites/${encodeURIComponent(row.name)}`)}
          className="text-left font-medium text-text-token-primary transition-colors hover:text-accent-brand"
        >
          {row.name}
        </button>
      ),
    },
    {
      key: "status", header: "STATUS", align: "center", render: (row) => (
        <Badge className={row.status === "Active"
          ? "bg-status-success/15 text-status-success border-status-success/30"
          : "bg-status-warning/15 text-status-warning border-status-warning/30"
        }>{row.status}</Badge>
      ),
    },
    { key: "activeMeters", header: "ACTIVE METERS", sortable: true, align: "center" },
    { key: "balanceAvg", header: "BALANCE AVG", sortable: true, align: "center" },
    { key: "consumption", header: "CONSUMPTION", sortable: true, align: "center" },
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
    <FPageLayout
      kpiRow={<>
        <KPICard
          label="Sites Active"
          value="5"
          trendDirection="flat"
          trendValue="0"
          trendPeriod="previous billing cycle"
          trendLabel="Stable vs last cycle"
        />
        <KPICard
          label="Collection Rate"
          value="92.6%"
          trendDirection="up"
          trendValue="0.8%"
          trendPeriod="previous billing cycle"
          trendLabel="Up 0.8% vs last cycle"
          trendTone="positive"
          variant="success"
        />
        <KPICard
          label="Active Alerts"
          value="8"
          trendDirection="up"
          trendValue="2"
          trendPeriod="last week"
          trendLabel="2 new vs last week"
          trendTone="warning"
          variant="warning"
        />
        <KPICard
          label="Efficiency Score"
          value="69"
          subtitle="Portfolio trend mixed"
          trendDirection="flat"
          trendValue="0 pts"
          trendPeriod="previous billing cycle"
          trendLabel="Mixed vs last cycle"
          trendTone="neutral"
        />
      </>}
      primaryContent={
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-micro text-text-token-disabled">PORTFOLIO TABLE</p>
              <h2 className="text-heading">Portfolio Scan</h2>
            </div>
            <p className="hidden text-small text-text-token-disabled xl:block">
              Sort by risk, balance exposure, or read freshness.
            </p>
          </div>
          <DataTable
            columns={siteColumns}
            data={prioritizedSites}
          />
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
              title: "WHAT WILL HAPPEN",
              detail: [whatWillHappenPrimary, whatWillHappenSecondary].filter(Boolean).join(" "),
            },
            {
              title: "WHAT TO DO NEXT",
              detail: `Review risk at ${prioritySiteName} first, then use Billing to generate the ${highestExposureSite.name} billing pack.`,
            },
          ]}
          className="border border-surface-border/80 bg-surface-raised shadow-none"
          paddingClassName="px-5 py-4"
          actionsLabel="NEXT ACTIONS"
          actionsContainerClassName="flex flex-col gap-2"
          actionButtonClassName="w-full justify-between border-white/10 bg-transparent text-text-token-secondary shadow-none hover:border-surface-border hover:bg-surface-overlay hover:text-text-token-primary"
          primaryActionButtonClassName="border-accent-brand bg-accent-brand text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:bg-accent-brand/90 hover:text-white"
          suggestedActions={[
            { label: "Review Risk", onClick: () => navigate(prioritySitePath) },
            { label: "Generate Billing Pack", onClick: () => navigate(billingPath) },
          ]}
        />
      }
      detailSection={
        <div className="space-y-4">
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
                variant="outline"
                onClick={() => navigate(prioritySitePath)}
                className="border-surface-border bg-surface-raised/90 text-text-token-primary shadow-none hover:bg-surface-overlay hover:text-text-token-primary"
              >
                Open site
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
              meta="Immediate balance exposure review required"
              className="border border-status-critical/20 bg-status-critical/5 p-4"
            />
            <AlertItem
              severity="warning"
              title="Centurion Mall elevated consumption"
              detail="Current cycle electricity remains above internal baseline"
              meta="Highest billing exposure in the current cycle"
              className="border border-status-warning/20 bg-status-warning/10 p-4"
            />
          </div>
        </div>
      }
    />
  );
};

export default PortfolioDashboard;
