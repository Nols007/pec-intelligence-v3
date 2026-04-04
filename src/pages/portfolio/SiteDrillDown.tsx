import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import { Badge } from "@/components/ui/badge";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { allMeters, siteData } from "@/pages/portfolio/siteData";
import { buildPortfolioIntelligence, parseLastReadToHours } from "@/pages/portfolio/intelligence";

interface UnitRow {
  unit: string;
  meterId: string;
  stsVersion: string;
  lastRead: string;
  health: string;
}

const readColor = (lastRead: string) => {
  if (lastRead.includes("day")) {
    const d = parseInt(lastRead);
    if (d > 7) return "text-status-critical";
    return "text-status-warning";
  }
  return "text-status-success";
};

const healthBadge = (h: string) => {
  const map: Record<string, string> = {
    Active: "bg-status-success/15 text-status-success border-status-success/30",
    Warning: "bg-status-warning/15 text-status-warning border-status-warning/30",
    Critical: "bg-status-critical/15 text-status-critical border-status-critical/30",
  };
  return map[h] || map.Active;
};

const balanceTrendBySite: Record<string, { direction: "up" | "down" | "flat"; value: string }> = {
  "Sandton Office Park": { direction: "up", value: "R 9,000" },
  "Greenfields Complex": { direction: "down", value: "R 1,800" },
  "Rosebank Heights": { direction: "flat", value: "R 0" },
  "Parkview Estate": { direction: "down", value: "R 2,000" },
  "Centurion Mall": { direction: "up", value: "R 14,000" },
};
const siteKpiProfile: Record<string, { totalMeters: string; collectionRate: string }> = {
  "Sandton Office Park": { totalMeters: "14", collectionRate: "90%" },
  "Greenfields Complex": { totalMeters: "9", collectionRate: "96%" },
  "Rosebank Heights": { totalMeters: "7", collectionRate: "93%" },
  "Parkview Estate": { totalMeters: "4", collectionRate: "97%" },
  "Centurion Mall": { totalMeters: "12", collectionRate: "92%" },
};
const siteNarratives: Record<string, (balanceAvg: string, openAlerts: number) => string> = {
  "Sandton Office Park": (balanceAvg, openAlerts) =>
    `Sandton Office Park carries the highest current portfolio risk, with ${openAlerts} open alerts, a rising trend, and ${balanceAvg} avg balance exposure. Resolve the offline meter and legacy meter risk first, then use Billing to export site or portfolio reporting.`,
  "Greenfields Complex": (balanceAvg, openAlerts) =>
    `Greenfields Complex remains stable, with ${openAlerts} open alert and ${balanceAvg} avg balance exposure. Clear the current issue to preserve collection performance, then use Billing to export site or portfolio reporting.`,
  "Rosebank Heights": (balanceAvg, openAlerts) =>
    `Rosebank Heights remains moderate risk, with ${openAlerts} open alert, a stable trend, and ${balanceAvg} avg balance exposure. Resolve the stale read and legacy meter risk, then use Billing to export site or portfolio reporting.`,
  "Parkview Estate": (balanceAvg) =>
    `Parkview Estate remains the lowest current portfolio risk, with no open alerts, an improving trend, and ${balanceAvg} avg balance exposure. Maintain current performance, then use Billing to export site or portfolio reporting.`,
  "Centurion Mall": (balanceAvg, openAlerts) =>
    `Centurion Mall carries the highest financial exposure in the portfolio, with ${balanceAvg} avg balance exposure, ${openAlerts} open alerts, and a rising risk trend. Review billing significance and meter health first, then use Billing to export site or portfolio reporting.`,
};
const siteAlerts: Record<string, Array<{ severity: "critical" | "warning"; title: string; detail: string; actionLabel: "Schedule Inspection" | "Review Alert"; actionMessage: string }>> = {
  "Sandton Office Park": [
    {
      severity: "critical",
      title: "Offline meter — Unit 7B",
      detail: "Critical stale read · 34 days without data · MEL-0042 · legacy meter risk",
      actionLabel: "Schedule Inspection",
      actionMessage: "Inspection queued for Unit 7B at Sandton Office Park",
    },
    {
      severity: "warning",
      title: "Legacy meter risk — Unit 11A",
      detail: "STS-1 rollover exposure before Q3 2026 · MEL-0045",
      actionLabel: "Review Alert",
      actionMessage: "Alert review coming soon for Sandton Office Park",
    },
  ],
  "Greenfields Complex": [
    {
      severity: "warning",
      title: "Elevated consumption — Unit 23",
      detail: "Water usage remains above recent operating baseline · MWL-0088",
      actionLabel: "Review Alert",
      actionMessage: "Alert review coming soon for Greenfields Complex",
    },
  ],
  "Rosebank Heights": [
    {
      severity: "warning",
      title: "Legacy meter risk — Unit 3A",
      detail: "STS-1 stale read at 14 days · MEL-0101",
      actionLabel: "Review Alert",
      actionMessage: "Alert review coming soon for Rosebank Heights",
    },
  ],
  "Parkview Estate": [],
  "Centurion Mall": [
    {
      severity: "warning",
      title: "Elevated consumption — Store 4",
      detail: "Highest financial exposure in the portfolio with above-baseline electricity billing",
      actionLabel: "Review Alert",
      actionMessage: "Alert review coming soon for Centurion Mall",
    },
    {
      severity: "warning",
      title: "Stale read risk — Store 4",
      detail: "Warning stale read at 9 days · MEL-0102",
      actionLabel: "Schedule Inspection",
      actionMessage: "Inspection queued for Store 4 at Centurion Mall",
    },
  ],
};
const buildBillingPath = (siteName: string) => `/portfolio/billing?site=${encodeURIComponent(siteName)}`;

const SiteDrillDown = () => {
  const navigate = useNavigate();
  const { siteName } = useParams();
  const name = decodeURIComponent(siteName || "Sandton Office Park");
  const billingPath = buildBillingPath(name);
  const intelligence = buildPortfolioIntelligence();
  const selectedSite = siteData.find((site) => site.name === name);
  const selectedSiteIntelligence = intelligence.sites.find((site) => site.name === name);
  const selectedMeters = allMeters
    .filter((meter) => meter.site === name)
    .map(({ unit, meterId, stsVersion, lastRead, health }) => ({ unit, meterId, stsVersion, lastRead, health }))
    .sort((a, b) => {
      const healthRank = { Critical: 0, Warning: 1, Active: 2 };
      const rankDelta = healthRank[a.health as keyof typeof healthRank] - healthRank[b.health as keyof typeof healthRank];
      if (rankDelta !== 0) return rankDelta;
      return parseLastReadToHours(b.lastRead) - parseLastReadToHours(a.lastRead);
    });
  const activeMeters = selectedSite?.activeMeters.toString() ?? "12";
  const avgBalance = selectedSiteIntelligence?.balanceAvg ?? selectedSite?.balanceAvg ?? "R 82,000";
  const balanceTrend = balanceTrendBySite[name] ?? { direction: "flat", value: "R 0" };
  const kpiProfile = siteKpiProfile[name] ?? { totalMeters: activeMeters, collectionRate: "92%" };
  const siteNarrative = (siteNarratives[name] ?? siteNarratives["Sandton Office Park"])(
    avgBalance,
    selectedSiteIntelligence?.openAlerts ?? selectedSite?.openAlerts ?? 0,
  );
  const topAlerts = siteAlerts[name] ?? siteAlerts["Sandton Office Park"];

  const unitColumns: DataTableColumn<UnitRow>[] = [
    { key: "unit", header: "UNIT", sortable: true },
    { key: "meterId", header: "METER ID", sortable: true, align: "center" },
    {
      key: "stsVersion", header: "STS", align: "center", render: (row) => (
        <Badge className={row.stsVersion === "STS-1"
          ? "bg-status-warning/15 text-status-warning border-status-warning/30 text-[0.6rem]"
          : row.stsVersion === "STS-2"
            ? "bg-status-success/15 text-status-success border-status-success/30 text-[0.6rem]"
            : "bg-surface-overlay text-text-token-disabled border-surface-border text-[0.6rem]"
        }>{row.stsVersion}</Badge>
      ),
    },
    {
      key: "lastRead", header: "LAST READ", align: "center", render: (row) => (
        <span className={readColor(row.lastRead)}>{row.lastRead}</span>
      ),
    },
    {
      key: "health", header: "HEALTH", align: "center", render: (row) => (
        <Badge className={`${healthBadge(row.health)} text-[0.6rem]`}>{row.health}</Badge>
      ),
    },
  ];

  return (
    <div>
      <p className="text-small text-text-token-disabled mb-4">Portfolio / {name}</p>
      <FPageLayout
        kpiRow={<>
          <KPICard label="Total Meters" value={kpiProfile.totalMeters} trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" />
          <KPICard label="Active Meters" value={activeMeters} trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" variant="success" />
          <KPICard label="Avg Balance" value={avgBalance} trendDirection={balanceTrend.direction} trendValue={balanceTrend.value} trendPeriod="previous billing cycle" />
          <KPICard label="Collection Rate" value={kpiProfile.collectionRate} trendDirection="up" trendValue="0.8%" trendPeriod="previous billing cycle" />
        </>}
        primaryContent={
          <DataTable
            columns={unitColumns}
            data={selectedMeters}
            rowActions={[
              { label: "View Meter Details", onClick: (row) => toast.info(`Meter detail coming soon for ${row.meterId}`) },
              { label: "Schedule Inspection", onClick: (row) => toast.info(`Inspection queued for ${row.unit} at ${name}`) },
            ]}
          />
        }
        insightPanel={
          <InsightCard
            title="Risk Summary"
            narratives={[siteNarrative]}
            showRegenerate={false}
            actionButtonClassName="w-full justify-between border-white/10 bg-transparent text-text-token-secondary shadow-none hover:border-surface-border hover:bg-surface-overlay hover:text-text-token-primary"
            suggestedActions={[{ label: "Generate Billing Pack", onClick: () => navigate(billingPath) }]}
          />
        }
        detailSection={
          <div className="space-y-3">
            <p className="text-micro text-text-token-disabled">TOP ALERTS</p>
            {topAlerts.length > 0 ? (
              topAlerts.map((alert) => (
                <AlertItem
                  key={alert.title}
                  severity={alert.severity}
                  title={alert.title}
                  detail={alert.detail}
                  onDismiss={() => {}}
                  primaryAction={{ label: alert.actionLabel, onClick: () => toast.info(alert.actionMessage) }}
                />
              ))
            ) : (
              <p className="text-small text-text-token-secondary">
                No active alerts. {name} remains on an improving trend with limited balance exposure.
              </p>
            )}
          </div>
        }
      />
    </div>
  );
};

export default SiteDrillDown;
