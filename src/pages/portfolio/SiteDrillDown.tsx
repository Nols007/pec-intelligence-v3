import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import PortfolioActionModal, {
  type PortfolioActionFormValues,
} from "@/components/portfolio/PortfolioActionModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  createPortfolioOperation,
  formatOperationCreatedAt,
  getPortfolioOperationSourceLabel,
  getSiteOpenOperations,
  usePortfolioOperations,
  type PortfolioActionPriority,
  type PortfolioActionTeam,
  type PortfolioActionType,
  type PortfolioOperationSource,
} from "@/pages/portfolio/operationsData";
import { allMeters, siteData } from "@/pages/portfolio/siteData";
import { buildPortfolioIntelligence, parseLastReadToHours } from "@/pages/portfolio/intelligence";

interface UnitRow {
  unit: string;
  meterId: string;
  stsVersion: string;
  lastRead: string;
  health: string;
}

interface SiteAlert {
  severity: "critical" | "warning";
  title: string;
  detail: string;
  actionLabel: "Schedule Inspection" | "Review Alert";
  actionMessage: string;
}

interface ActionModalState {
  title: string;
  description: string;
  initialValues: Partial<PortfolioActionFormValues>;
  sourceContext: PortfolioOperationSource;
  relatedAlertTitle?: string;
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

const stsBadge = (version: string) => {
  if (version === "STS-1") return "bg-status-warning/15 text-status-warning border-status-warning/30";
  if (version === "STS-2") return "bg-status-success/15 text-status-success border-status-success/30";
  return "bg-surface-overlay text-text-token-disabled border-surface-border";
};

const actionResponseStatusBadgeClassNames = {
  Pending: "bg-status-warning/12 text-status-warning border-status-warning/25",
  "In Progress": "bg-status-info/12 text-status-info border-status-info/25",
  Completed: "bg-status-success/12 text-status-success border-status-success/25",
};

const actionResponsePriorityBadgeClassNames = {
  Critical: "bg-status-critical/12 text-status-critical border-status-critical/25",
  High: "bg-status-warning/12 text-status-warning border-status-warning/25",
  Normal: "bg-surface-overlay text-text-token-secondary border-surface-border",
};

const balanceTrendBySite: Record<string, { direction: "up" | "down" | "flat"; value: string }> = {
  "Sandton Office Park": { direction: "up", value: "R 9,000" },
  "Greenfields Complex": { direction: "down", value: "R 1,800" },
  "Rosebank Heights": { direction: "flat", value: "R 0" },
  "Parkview Estate": { direction: "down", value: "R 2,000" },
  "Centurion Mall": { direction: "up", value: "R 14,000" },
};
const siteKpiProfile: Record<string, { collectionRate: string }> = {
  "Sandton Office Park": { collectionRate: "90%" },
  "Greenfields Complex": { collectionRate: "96%" },
  "Rosebank Heights": { collectionRate: "93%" },
  "Parkview Estate": { collectionRate: "97%" },
  "Centurion Mall": { collectionRate: "92%" },
};
const siteNarratives: Record<string, (balanceAvg: string, openAlerts: number) => string> = {
  "Sandton Office Park": (balanceAvg, openAlerts) =>
    `Sandton carries the highest current portfolio risk with ${openAlerts} open alerts, a rising trend, and avg balance exposure of ${balanceAvg}. Immediate focus should be on resolving the stale read and legacy meter risk to stabilise operational performance and reduce exposure.`,
  "Greenfields Complex": (balanceAvg, openAlerts) =>
    `Greenfields remains stable with ${openAlerts} open alert and avg balance exposure of ${balanceAvg}. Immediate focus should be on resolving the current operational issue to preserve stable performance.`,
  "Rosebank Heights": (balanceAvg, openAlerts) =>
    `Rosebank remains moderate risk with ${openAlerts} open alert, a stable trend, and avg balance exposure of ${balanceAvg}. Immediate focus should be on resolving the stale read and legacy meter exposure to contain further risk.`,
  "Parkview Estate": (balanceAvg) =>
    `Parkview remains the lowest current portfolio risk with no open alerts, an improving trend, and avg balance exposure of ${balanceAvg}. Immediate focus should remain on maintaining current operating performance.`,
  "Centurion Mall": (balanceAvg, openAlerts) =>
    `Centurion carries the highest financial exposure with avg balance exposure of ${balanceAvg}, ${openAlerts} open alerts, and a rising trend. Immediate focus should be on addressing elevated consumption and stale read risk to reduce exposure.`,
};
const siteAlerts: Record<string, SiteAlert[]> = {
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

const SiteDrillDown = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { siteName } = useParams();
  const name = decodeURIComponent(siteName || "Sandton Office Park");
  const operations = usePortfolioOperations();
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
    })
    .slice(0, 5);
  const activeMeters = selectedSite?.activeMeters.toString() ?? "0";
  const totalMeters = selectedSite?.totalMeters.toString() ?? String(selectedMeters.length);
  const avgBalance = selectedSiteIntelligence?.balanceAvg ?? selectedSite?.balanceAvg ?? "R 82,000";
  const balanceTrend = balanceTrendBySite[name] ?? { direction: "flat", value: "R 0" };
  const kpiProfile = siteKpiProfile[name] ?? { collectionRate: "92%" };
  const avgBalanceDisplay = isMobile ? avgBalance.replace(/^R\s+/, "R") : avgBalance;
  const avgBalanceLabel = isMobile ? "Avg Balance" : "Avg Balance Exposure";
  const baseStabilityLabel = isMobile ? "Stable vs prior cycle" : "No material change vs previous billing cycle";
  const balanceTrendLabel = balanceTrend.direction === "up"
    ? isMobile
      ? `Exposure up ${balanceTrend.value} vs prior cycle`
      : `Exposure up ${balanceTrend.value} vs previous billing cycle`
    : balanceTrend.direction === "down"
      ? isMobile
        ? `Exposure down ${balanceTrend.value} vs prior cycle`
        : `Exposure down ${balanceTrend.value} vs previous billing cycle`
      : baseStabilityLabel;
  const siteNarrative = (siteNarratives[name] ?? siteNarratives["Sandton Office Park"])(
    avgBalance,
    selectedSiteIntelligence?.openAlerts ?? selectedSite?.openAlerts ?? 0,
  );
  const topAlerts = siteAlerts[name] ?? siteAlerts["Sandton Office Park"];
  const [visibleAlerts, setVisibleAlerts] = useState<SiteAlert[]>(topAlerts);
  const [dismissTargetTitle, setDismissTargetTitle] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<ActionModalState | null>(null);
  const [highlightedOperationId, setHighlightedOperationId] = useState<string | null>(null);
  const [highlightedAlertTitle, setHighlightedAlertTitle] = useState<string | null>(null);

  useEffect(() => {
    setVisibleAlerts(topAlerts);
    setDismissTargetTitle(null);
    setActionModal(null);
  }, [topAlerts]);

  useEffect(() => {
    if (!highlightedOperationId && !highlightedAlertTitle) return undefined;

    const timeoutId = window.setTimeout(() => {
      setHighlightedOperationId(null);
      setHighlightedAlertTitle(null);
    }, 2800);

    return () => window.clearTimeout(timeoutId);
  }, [highlightedAlertTitle, highlightedOperationId]);

  const handleDismissAlert = (title: string) => {
    setVisibleAlerts((currentAlerts) => currentAlerts.filter((alert) => alert.title !== title));
    toast.info(`${title} dismissed from this view`);
  };

  const buildAlertUnitOrMeter = (alert: SiteAlert) => {
    const unit = alert.title.split("—")[1]?.trim() ?? "";
    const meterId = alert.detail.match(/\b[A-Z]{2,4}-\d{3,4}\b/)?.[0] ?? "";
    return [unit, meterId].filter(Boolean).join(" · ");
  };

  const findOperationForAlert = (alert: SiteAlert) => {
    const unitOrMeter = buildAlertUnitOrMeter(alert);
    const supportedActionTypes: PortfolioActionType[] = alert.actionLabel === "Schedule Inspection"
      ? ["Schedule Inspection"]
      : ["Request Technical Review", "Escalate to PEC Operations"];

    return operations.find(
      (operation) =>
        operation.siteName === name &&
        operation.status !== "Completed" &&
        operation.unitOrMeter === unitOrMeter &&
        supportedActionTypes.includes(operation.actionType),
    );
  };

  const findOperationForMeter = (row: UnitRow) =>
    operations.find(
      (operation) =>
        operation.siteName === name &&
        operation.status !== "Completed" &&
        operation.unitOrMeter === `${row.unit} · ${row.meterId}` &&
        operation.actionType === "Schedule Inspection",
    );

  const siteOpenOperations = getSiteOpenOperations(name, operations).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  const openActionModal = ({
    title,
    description,
    actionType,
    unitOrMeter = "",
    priority = "High",
    team = "Utility Analyst",
    preferredTiming = "Within 24 hours",
    notes = "",
    sourceContext,
    relatedAlertTitle,
  }: {
    title: string;
    description: string;
    actionType: PortfolioActionType;
    unitOrMeter?: string;
    priority?: PortfolioActionPriority;
    team?: PortfolioActionTeam;
    preferredTiming?: string;
    notes?: string;
    sourceContext: PortfolioOperationSource;
    relatedAlertTitle?: string;
  }) => {
    setActionModal({
      title,
      description,
      sourceContext,
      relatedAlertTitle,
      initialValues: {
        actionType,
        site: name,
        unitOrMeter,
        priority,
        team,
        preferredTiming,
        notes,
      },
    });
  };

  const openAlertActionModal = (alert: SiteAlert) => {
    const isInspection = alert.actionLabel === "Schedule Inspection";
    openActionModal({
      title: isInspection ? "Schedule Inspection" : "Review Alert",
      description: isInspection
        ? "Create an action response for field inspection and operational follow-up."
        : "Create an action response for technical review and operational follow-up.",
      actionType: isInspection ? "Schedule Inspection" : "Request Technical Review",
      unitOrMeter: buildAlertUnitOrMeter(alert),
      priority: alert.severity === "critical" ? "Critical" : "High",
      team: isInspection ? "Field Services" : "Utility Analyst",
      preferredTiming: alert.severity === "critical" ? "Immediate response" : "Within 24 hours",
      notes: `${alert.title}. ${alert.detail}`,
      sourceContext: "Site Alert",
      relatedAlertTitle: alert.title,
    });
  };

  const openMeterInspectionModal = (row: UnitRow) => {
    const existingOperation = findOperationForMeter(row);
    if (existingOperation) {
      toast.info(`An inspection action is already ${existingOperation.status.toLowerCase()} in Action Response for ${row.unit}.`);
      return;
    }

    const priority = row.health === "Critical" ? "Critical" : row.health === "Warning" ? "High" : "Normal";
    openActionModal({
      title: "Schedule Inspection",
      description: "Create an action response for the selected operational priority meter.",
      actionType: "Schedule Inspection",
      unitOrMeter: `${row.unit} · ${row.meterId}`,
      priority,
      team: "Field Services",
      preferredTiming: priority === "Critical" ? "Immediate response" : "Within 24 hours",
      notes: `Inspection requested from Operational Priority Meters. Last read: ${row.lastRead}. Health: ${row.health}.`,
      sourceContext: "Meter Health",
    });
  };

  const handleCreateAction = (values: PortfolioActionFormValues) => {
    const createdOperation = createPortfolioOperation({
      siteName: values.site,
      unitOrMeter: values.unitOrMeter,
      actionType: values.actionType,
      priority: values.priority,
      team: values.team,
      preferredTiming: values.preferredTiming,
      notes: values.notes,
      sourceContext: actionModal?.sourceContext ?? "Site Detail",
    });

    setHighlightedOperationId(createdOperation.id);
    if (actionModal?.relatedAlertTitle) {
      setHighlightedAlertTitle(actionModal.relatedAlertTitle);
    }

    toast.success(
      `Action response created: ${values.actionType} for ${values.site}${values.unitOrMeter ? ` · ${values.unitOrMeter}` : ""}.`,
    );
    setActionModal(null);
  };

  const unitColumns: DataTableColumn<UnitRow>[] = [
    { key: "unit", header: "UNIT", sortable: true },
    { key: "meterId", header: "METER ID", sortable: true, align: "center" },
    {
      key: "stsVersion", header: "STS", align: "center", render: (row) => (
        <Badge className={`${stsBadge(row.stsVersion)} text-[0.6rem]`}>{row.stsVersion}</Badge>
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
  const meterRowActions = [
    { label: "View Meter Details", onClick: (row: UnitRow) => toast.info(`Meter detail coming soon for ${row.meterId}`) },
    { label: "Schedule Inspection", onClick: (row: UnitRow) => openMeterInspectionModal(row) },
  ];

  return (
    <div className="space-y-6 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:pb-0">
      <div className="space-y-3 md:space-y-4">
        <div className="rounded-lg border border-surface-border/70 bg-surface-overlay/58 px-3 py-2.5 md:hidden">
          <button
            onClick={() => navigate("/portfolio/sites")}
            className="inline-flex items-center gap-2 text-small font-medium text-text-token-primary transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-status-info" />
            Back to Sites
          </button>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-white/32">
            <button
              onClick={() => navigate("/portfolio")}
              className="transition-colors hover:text-white/55"
            >
              Portfolio
            </button>
            <span>/</span>
            <button
              onClick={() => navigate("/portfolio/sites")}
              className="transition-colors hover:text-white/55"
            >
              Sites
            </button>
            <span>/</span>
            <span className="text-white/42">{name}</span>
          </div>
        </div>

        <div className="hidden flex-col gap-3 rounded-xl border border-surface-border/60 bg-gradient-to-r from-surface-overlay/62 via-surface-raised/62 to-surface-overlay/56 px-4 py-3.5 shadow-[0_10px_20px_rgba(0,0,0,0.12)] ring-1 ring-white/4 backdrop-blur-md md:flex md:flex-row md:items-center md:justify-between">
          <button
            onClick={() => navigate("/portfolio/sites")}
            className="group inline-flex items-center gap-2.5 self-start rounded-full border border-status-info/35 bg-gradient-to-r from-surface-raised/96 to-surface-overlay px-4 py-2.5 text-small font-semibold text-white shadow-[0_14px_26px_rgba(0,0,0,0.22),0_0_18px_rgba(96,165,250,0.1),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all hover:-translate-y-px hover:scale-[1.02] hover:border-status-info/55 hover:brightness-110 hover:shadow-[0_18px_30px_rgba(0,0,0,0.24),0_0_30px_rgba(96,165,250,0.16),inset_0_1px_0_rgba(255,255,255,0.14)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-info/45 focus-visible:ring-offset-0"
          >
            <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full border border-status-info/35 bg-status-info/14 text-status-info shadow-[0_0_14px_rgba(96,165,250,0.14),inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors group-hover:border-status-info/50 group-hover:bg-status-info/22 group-hover:text-white">
              <ArrowLeft className="h-4.5 w-4.5 stroke-[2.35]" />
            </span>
            <span className="tracking-[0.01em]">Back to Sites</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/30">
            <button
              onClick={() => navigate("/portfolio")}
              className="transition-colors hover:text-white/55"
            >
              Portfolio
            </button>
            <span>/</span>
            <button
              onClick={() => navigate("/portfolio/sites")}
              className="transition-colors hover:text-white/55"
            >
              Sites
            </button>
            <span>/</span>
            <span className="text-white/42">{name}</span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-heading text-text-token-primary">{name}</h1>
          <PortfolioBillingCycleContext />
        </div>
      </div>

      <FPageLayout
        kpiRow={<>
          <KPICard
            label="Total Meters"
            value={totalMeters}
            trendDirection="flat"
            trendValue="0"
            trendPeriod="previous billing cycle"
            trendLabel={isMobile ? "Stable vs prior cycle" : undefined}
          />
          <KPICard
            label="Active Meters"
            value={activeMeters}
            trendDirection="flat"
            trendValue="0"
            trendPeriod="previous billing cycle"
            trendLabel={isMobile ? "Stable vs prior cycle" : undefined}
            variant="success"
          />
          <KPICard
            label={avgBalanceLabel}
            value={avgBalanceDisplay}
            trendDirection={balanceTrend.direction}
            trendValue={balanceTrend.value}
            trendPeriod="previous billing cycle"
            trendLabel={balanceTrendLabel}
          />
          <KPICard
            label="Collection Rate"
            value={kpiProfile.collectionRate}
            trendDirection="up"
            trendValue="0.8%"
            trendPeriod="previous billing cycle"
            trendLabel={isMobile ? "Up 0.8% vs prior cycle" : undefined}
          />
        </>}
        primaryContent={
          <div className="space-y-4">
            <p className="text-micro text-text-token-disabled">Operational Priority Meters</p>
            <div className="space-y-2.5 md:hidden">
              {selectedMeters.map((meter) => (
                <div
                  key={meter.meterId}
                  className="rounded-xl border border-surface-border bg-surface-raised/88 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[0.62rem] uppercase tracking-[0.13em] text-text-token-disabled">Unit</p>
                      <p className="text-sm font-medium text-text-token-primary">{meter.unit}</p>
                    </div>
                    <Badge className={`${healthBadge(meter.health)} text-[0.64rem]`}>
                      {meter.health}
                    </Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                      <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Meter ID</p>
                      <p className="mt-0.5 text-xs text-text-token-primary">{meter.meterId}</p>
                    </div>
                    <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                      <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">STS</p>
                      <Badge className={`${stsBadge(meter.stsVersion)} mt-1 text-[0.6rem]`}>{meter.stsVersion}</Badge>
                    </div>
                  </div>

                  <div className="mt-2.5 rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                    <p className="text-[0.58rem] uppercase tracking-[0.12em] text-text-token-disabled">Last Read</p>
                    <p className={`mt-0.5 text-xs ${readColor(meter.lastRead)}`}>{meter.lastRead}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-[0.68rem]"
                      onClick={() => meterRowActions[0].onClick(meter)}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-[0.68rem]"
                      onClick={() => meterRowActions[1].onClick(meter)}
                    >
                      Inspect
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <DataTable
              className="hidden md:block"
              columns={unitColumns}
              data={selectedMeters}
              rowActions={meterRowActions}
            />
          </div>
        }
        insightPanel={
          <InsightCard
            title="Risk Summary"
            narratives={[siteNarrative]}
            showRegenerate={false}
          />
        }
        detailSection={
          <div className="space-y-4">
            <div className="space-y-3.5">
              <p className="text-micro text-text-token-disabled">TOP ALERTS</p>
              {visibleAlerts.length > 0 ? (
                visibleAlerts.map((alert) => {
                  const existingOperation = findOperationForAlert(alert);
                  const isHighlighted = highlightedAlertTitle === alert.title;

                  return (
                    <AlertItem
                      key={alert.title}
                      severity={alert.severity}
                      title={alert.title}
                      detail={alert.detail}
                      className={isHighlighted ? "ring-1 ring-status-info/30 shadow-[0_0_0_1px_rgba(96,165,250,0.16)]" : undefined}
                      dismissLabel="Dismiss from Active View"
                      onDismiss={existingOperation ? undefined : () => setDismissTargetTitle(alert.title)}
                      primaryAction={
                        existingOperation
                          ? undefined
                          : {
                              label: alert.actionLabel,
                              onClick: () => openAlertActionModal(alert),
                            }
                      }
                      footerContent={
                        existingOperation ? (
                          <div className="rounded-lg border border-status-info/20 bg-status-info/8 px-3 py-3">
                            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                              <div className="space-y-1">
                                <p className="text-sm font-medium text-text-token-primary">
                                  Action Created • {existingOperation.status === "In Progress" ? "Active Response" : "Pending Response"}
                                </p>
                                <p className="text-xs text-text-token-secondary">
                                  {formatOperationCreatedAt(existingOperation.createdAt)} • {existingOperation.team} • {existingOperation.priority}
                                </p>
                                <p className="text-xs text-text-token-secondary">
                                  {getPortfolioOperationSourceLabel(existingOperation.sourceContext)}
                                </p>
                              </div>
                              <button
                                onClick={() => navigate("/portfolio/operations")}
                                className="text-sm font-medium text-status-info transition-colors hover:text-white"
                              >
                                View in Action Response Centre
                              </button>
                            </div>
                          </div>
                        ) : undefined
                      }
                    />
                  );
                })
              ) : (
                <p className="text-small text-text-token-secondary">
                  No active alerts. {name} remains on an improving trend with limited balance exposure.
                </p>
              )}
            </div>

            {siteOpenOperations.length > 0 && (
              <div className="space-y-3.5">
                <p className="text-micro text-text-token-disabled">ACTIVE ACTION RESPONSES</p>
                <div className="space-y-2.5">
                  {siteOpenOperations.map((operation) => {
                    const isHighlighted = highlightedOperationId === operation.id;

                    return (
                      <div
                        key={operation.id}
                        className={`rounded-lg border px-4 py-3 transition-all ${
                          isHighlighted
                            ? "border-status-info/30 bg-status-info/8 shadow-[0_0_0_1px_rgba(96,165,250,0.16)]"
                            : "border-surface-border bg-surface-raised/60"
                        }`}
                      >
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-1.5">
                            <p className="text-sm font-medium text-text-token-primary">{operation.actionType}</p>
                            <p className="text-xs text-text-token-secondary">{operation.unitOrMeter || name}</p>
                          </div>
                          <Badge className={`${actionResponseStatusBadgeClassNames[operation.status]} self-start`}>
                            {operation.status}
                          </Badge>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge className="bg-surface-overlay text-text-token-secondary border-surface-border">
                            {operation.team}
                          </Badge>
                          <Badge className={actionResponsePriorityBadgeClassNames[operation.priority]}>
                            {operation.priority}
                          </Badge>
                          <Badge className="bg-surface-overlay text-text-token-secondary border-surface-border">
                            {operation.preferredTiming}
                          </Badge>
                          <Badge className="bg-surface-overlay text-text-token-secondary border-surface-border">
                            {formatOperationCreatedAt(operation.createdAt)}
                          </Badge>
                          <Badge className="bg-surface-overlay text-text-token-secondary border-surface-border">
                            {getPortfolioOperationSourceLabel(operation.sourceContext)}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        }
      />

      <PortfolioActionModal
        open={Boolean(actionModal)}
        onOpenChange={(open) => {
          if (!open) setActionModal(null);
        }}
        title={actionModal?.title ?? "Create Action Response"}
        description={actionModal?.description}
        initialValues={actionModal?.initialValues}
        onSubmit={handleCreateAction}
      />

      <AlertDialog
        open={Boolean(dismissTargetTitle)}
        onOpenChange={(open) => {
          if (!open) setDismissTargetTitle(null);
        }}
      >
        <AlertDialogContent className="border-surface-border bg-surface-raised text-text-token-primary shadow-[0_28px_80px_rgba(0,0,0,0.46)]">
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-heading text-text-token-primary">
              Dismiss from Active View
            </AlertDialogTitle>
            <AlertDialogDescription className="text-small text-text-token-secondary">
              {dismissTargetTitle
                ? `${dismissTargetTitle} will be removed from the current site view. This only affects the demo session.`
                : "Remove this alert from the current active view."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel className="mt-0 border-surface-border bg-surface-overlay text-text-token-secondary hover:bg-surface-raised hover:text-text-token-primary">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-button-primary text-button-primary-foreground hover:bg-button-primary-hover"
              onClick={() => {
                if (dismissTargetTitle) {
                  handleDismissAlert(dismissTargetTitle);
                }
                setDismissTargetTitle(null);
              }}
            >
              Dismiss from Active View
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SiteDrillDown;
