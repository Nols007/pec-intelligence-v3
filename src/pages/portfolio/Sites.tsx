import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getPortfolioBillingCycleContextLabel,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import { buildPortfolioIntelligence, parseLastReadToHours, type SiteTrend } from "@/pages/portfolio/intelligence";
import { getSiteActionResponseSignal, usePortfolioOperations } from "@/pages/portfolio/operationsData";
import { getUtilitySplitLabel } from "@/pages/portfolio/siteData";

const trendBadgeClassNames: Record<SiteTrend, string> = {
  "Rising Risk": "bg-status-warning/10 text-status-warning border-status-warning/25",
  Stable: "bg-surface-overlay text-text-token-secondary border-surface-border",
  Improving: "bg-status-success/10 text-status-success border-status-success/25",
};

const parseBalanceAmount = (value: string) => Number(value.replace(/[^\d]/g, ""));

const getReadState = (lastRead: string) => {
  const hours = parseLastReadToHours(lastRead);

  if (hours >= 20 * 24) {
    return {
      label: `${parseInt(lastRead, 10)} days stale`,
      className: "text-status-critical",
    };
  }

  if (hours >= 7 * 24) {
    return {
      label: `${parseInt(lastRead, 10)} days stale`,
      className: "text-status-warning",
    };
  }

  return {
    label: "Fresh read",
    className: "text-status-success",
  };
};

const getAlertBadgeClassName = (openAlerts: number) => {
  if (openAlerts >= 3) return "bg-status-critical/15 text-status-critical border-status-critical/30";
  if (openAlerts > 0) return "bg-status-warning/15 text-status-warning border-status-warning/30";
  return "bg-status-success/10 text-status-success border-status-success/25";
};

const actionResponseBadgeClassNames = {
  calm: "bg-surface-overlay text-text-token-secondary border-surface-border",
  pending: "bg-status-warning/12 text-status-warning border-status-warning/25",
  active: "bg-status-info/12 text-status-info border-status-info/25",
};

const getContextLine = (openAlerts: number, lastRead: string, trend: SiteTrend) => {
  const alertLabel = openAlerts === 0 ? "No alerts" : `${openAlerts} ${openAlerts === 1 ? "alert" : "alerts"}`;
  return `${alertLabel} • ${getReadState(lastRead).label} • ${trend}`;
};

const getPriorityReadPhrase = (lastRead: string) => {
  if (lastRead.includes("day")) return `${parseInt(lastRead, 10)}-day stale read`;
  if (lastRead.includes("h")) return `${lastRead} read delay`;
  if (lastRead.includes("min")) return `${lastRead} read delay`;
  return "read freshness risk";
};

const PortfolioSites = () => {
  const navigate = useNavigate();
  const billingCycle = usePortfolioBillingCycle();
  const operations = usePortfolioOperations();
  const intelligence = buildPortfolioIntelligence();
  const rankedSites = [...intelligence.sites].sort((a, b) => {
    if (b.riskScore !== a.riskScore) return b.riskScore - a.riskScore;
    return parseBalanceAmount(b.balanceAvg) - parseBalanceAmount(a.balanceAvg);
  });
  const prioritySite = rankedSites[0];
  const priorityReadLabel = getReadState(prioritySite.lastRead).label;
  const prioritySiteActionSignal = getSiteActionResponseSignal(prioritySite.name, operations);

  const columns: DataTableColumn<(typeof rankedSites)[number] & { priorityRank: number }>[] = [
    {
      key: "priorityRank",
      header: "PRIORITY",
      align: "center",
      render: (row) => (
        <Badge
          className={
            row.priorityRank === 1
              ? "bg-accent-brand text-[0.65rem] text-white border-accent-brand/80"
              : "bg-surface-overlay text-[0.65rem] text-text-token-secondary border-surface-border"
          }
        >
          {row.priorityRank}
        </Badge>
      ),
    },
    {
      key: "name",
      header: "SITE",
      render: (row) => (
        <div className="space-y-1">
          <button
            onClick={() => navigate(`/portfolio/sites/${encodeURIComponent(row.name)}`)}
            className="text-left font-medium text-text-token-primary transition-colors hover:text-accent-brand"
          >
            {row.name}
          </button>
          <p className="text-xs leading-5 text-text-token-secondary">
            {getContextLine(row.openAlerts, row.lastRead, row.trend)}
          </p>
        </div>
      ),
    },
    { key: "totalMeters", header: "METER COUNT", align: "center" },
    {
      key: "utilitySplit",
      header: "UTILITY SPLIT",
      align: "center",
      render: (row) => (
        <span className="text-text-token-secondary">{getUtilitySplitLabel(row.utilitySplit)}</span>
      ),
    },
    { key: "balanceAvg", header: "AVG BALANCE EXPOSURE", align: "center" },
    {
      key: "actionResponse",
      header: "ACTION RESPONSE",
      align: "center",
      render: (row) => {
        const signal = getSiteActionResponseSignal(row.name, operations);

        return (
          <Badge className={`${actionResponseBadgeClassNames[signal.tone]} text-[0.65rem]`}>
            {signal.label}
          </Badge>
        );
      },
    },
    {
      key: "openAlerts",
      header: "OPEN ALERTS",
      align: "center",
      render: (row) => (
        <Badge className={`${getAlertBadgeClassName(row.openAlerts)} inline-flex items-center gap-1`}>
          {row.openAlerts > 0 && <AlertTriangle className="w-3 h-3" />}
          {row.openAlerts}
        </Badge>
      ),
    },
    {
      key: "lastRead",
      header: "LAST READ",
      align: "center",
      render: (row) => {
        const readState = getReadState(row.lastRead);
        return <span className={readState.className}>{row.lastRead}</span>;
      },
    },
    {
      key: "trend",
      header: "TREND",
      align: "center",
      render: (row) => (
        <Badge className={`${trendBadgeClassNames[row.trend]} text-[0.65rem]`}>
          {row.trend}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:pb-0">
      <div className="space-y-2 md:space-y-2.5">
        <PortfolioBillingCycleContext />
        <p className="text-micro text-text-token-disabled">PORTFOLIO SITES</p>
        <h2 className="text-heading">Operational Priority Sites</h2>
        <p className="text-small leading-6 text-text-token-secondary">
          Operational ranking for {getPortfolioBillingCycleContextLabel(billingCycle)}.
        </p>
        <div className="inline-flex max-w-full items-center rounded-full border border-surface-border/80 bg-gradient-to-r from-surface-overlay/72 via-surface-raised/84 to-surface-overlay/72 px-3 py-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.16)] ring-1 ring-white/5 backdrop-blur-md md:px-3.5">
          <span className="text-small leading-5 text-text-token-primary/88">
            Prioritised by operational risk, exposure, and data freshness.
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-accent-brand/18 bg-gradient-to-r from-accent-brand/10 via-surface-overlay/85 to-surface-raised/78 px-3.5 py-3.5 shadow-[0_16px_30px_rgba(0,0,0,0.18)] ring-1 ring-white/5 backdrop-blur-md md:px-4 md:py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent-brand shadow-[0_0_0_4px_rgba(242,201,76,0.08),0_0_14px_rgba(242,201,76,0.38)]" />
              <p className="text-micro text-text-token-disabled">PRIMARY FOCUS</p>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-text-token-primary">
              {prioritySite.name} requires immediate attention due to {prioritySite.openAlerts} open alerts and a {getPriorityReadPhrase(priorityReadLabel)}.
            </p>
            {prioritySiteActionSignal.count > 0 && (
              <p className="text-xs text-text-token-secondary">
                {prioritySiteActionSignal.label} response{prioritySiteActionSignal.count === 1 ? "" : "s"} already assigned for follow-up.
              </p>
            )}
          </div>
          <Button
            size="sm"
            onClick={() => navigate(`/portfolio/sites/${encodeURIComponent(prioritySite.name)}`)}
            className="self-start border border-white/10 bg-surface-raised/90 text-text-token-primary shadow-[0_10px_20px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-accent-brand/30 hover:bg-surface-overlay hover:text-white"
          >
            Open Site
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {rankedSites.map((site, index) => {
          const priorityRank = index + 1;
          const actionSignal = getSiteActionResponseSignal(site.name, operations);
          const readState = getReadState(site.lastRead);

          return (
            <div
              key={site.name}
              className="rounded-xl border border-surface-border bg-surface-raised/88 p-4 shadow-none"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      className={
                        priorityRank === 1
                          ? "bg-accent-brand text-[0.65rem] text-white border-accent-brand/80"
                          : "bg-surface-overlay text-[0.65rem] text-text-token-secondary border-surface-border"
                      }
                    >
                      {priorityRank}
                    </Badge>
                    <p className="text-sm font-medium text-text-token-primary">{site.name}</p>
                  </div>
                  <p className="text-xs leading-5 text-text-token-secondary">
                    {getContextLine(site.openAlerts, site.lastRead, site.trend)}
                  </p>
                </div>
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
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Utility Split</p>
                  <p className="text-sm text-text-token-secondary">{getUtilitySplitLabel(site.utilitySplit)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Avg Balance Exposure</p>
                  <p className="text-sm font-medium text-text-token-primary">{site.balanceAvg}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Action Response</p>
                  <Badge className={`${actionResponseBadgeClassNames[actionSignal.tone]} text-[0.65rem]`}>
                    {actionSignal.label}
                  </Badge>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Open Alerts</p>
                  <Badge className={`${getAlertBadgeClassName(site.openAlerts)} inline-flex items-center gap-1 text-[0.65rem]`}>
                    {site.openAlerts > 0 && <AlertTriangle className="w-3 h-3" />}
                    {site.openAlerts}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Last Read</p>
                  <p className={`text-sm ${readState.className}`}>{site.lastRead}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.12em] text-text-token-disabled">Trend</p>
                  <Badge className={`${trendBadgeClassNames[site.trend]} text-[0.65rem]`}>{site.trend}</Badge>
                </div>
              </div>

              <div className="mt-3">
                <Button
                  size="sm"
                  onClick={() => navigate(`/portfolio/sites/${encodeURIComponent(site.name)}`)}
                  className="w-full justify-between border border-white/10 bg-surface-raised/90 text-text-token-primary shadow-[0_10px_20px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-accent-brand/30 hover:bg-surface-overlay hover:text-white"
                >
                  Open Site
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={rankedSites.map((site, index) => ({ ...site, priorityRank: index + 1 }))}
        />
      </div>
    </div>
  );
};

export default PortfolioSites;
