import { useEffect, useState } from "react";
import KPICard from "@/components/KPICard";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PortfolioBillingCycleContext from "@/components/portfolio/PortfolioBillingCycleContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, Droplets, Flame } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  getPortfolioBillingCycleContextLabel,
  usePortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import { allMeters, type MeterRow } from "@/pages/portfolio/siteData";

const typeIcon = (type: string) => {
  if (type === "Electricity") return <Zap className="h-3 w-3" />;
  if (type === "Water") return <Droplets className="h-3 w-3" />;
  return <Flame className="h-3 w-3" />;
};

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

const PortfolioMeters = () => {
  const navigate = useNavigate();
  const billingCycle = usePortfolioBillingCycle();
  const [searchParams] = useSearchParams();
  const [siteFilter, setSiteFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [healthFilter, setHealthFilter] = useState("all");
  const [stsFilter, setStsFilter] = useState("all");

  const sites = [...new Set(allMeters.map((m) => m.site))];

  useEffect(() => {
    const siteParam = searchParams.get("site");
    const typeParam = searchParams.get("type");

    if (siteParam && sites.includes(siteParam)) {
      setSiteFilter(siteParam);
    }

    if (typeParam && ["Electricity", "Water", "Gas"].includes(typeParam)) {
      setTypeFilter(typeParam);
    }
  }, [searchParams, sites]);

  const filtered = allMeters.filter((m) => {
    if (siteFilter !== "all" && m.site !== siteFilter) return false;
    if (typeFilter !== "all" && m.type !== typeFilter) return false;
    if (healthFilter !== "all" && m.health !== healthFilter) return false;
    if (stsFilter !== "all" && m.stsVersion !== stsFilter) return false;
    return true;
  });

  const columns: DataTableColumn<MeterRow>[] = [
    { key: "meterId", header: "METER ID", sortable: true },
    { key: "site", header: "SITE", sortable: true },
    { key: "unit", header: "UNIT" },
    {
      key: "type",
      header: "TYPE",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-text-token-primary">
          {typeIcon(row.type)}
          {row.type}
        </span>
      ),
    },
    {
      key: "stsVersion", header: "STS", render: (row) => (
        <Badge className={`${stsBadge(row.stsVersion)} text-[0.6rem]`}>{row.stsVersion}</Badge>
      ),
    },
    {
      key: "lastRead", header: "LAST READ", sortable: true, render: (row) => (
        <span className={readColor(row.lastRead)}>{row.lastRead}</span>
      ),
    },
    {
      key: "health", header: "HEALTH", render: (row) => (
        <Badge className={`${healthBadge(row.health)} text-[0.6rem]`}>{row.health}</Badge>
      ),
    },
  ];

  const online = filtered.filter((m) => m.health !== "Critical").length;
  const offline = filtered.filter((m) => m.health === "Critical").length;
  const electricityCount = filtered.filter((m) => m.type === "Electricity").length;
  const waterCount = filtered.filter((m) => m.type === "Water").length;
  const gasCount = filtered.filter((m) => m.type === "Gas").length;

  const selectClass = "bg-surface-raised border-surface-border text-sm h-9";
  const rowActions = [
    { label: "View Meter Details", onClick: (row: MeterRow) => toast.info(`Meter detail coming soon for ${row.meterId}`) },
    { label: "Schedule Inspection", onClick: (row: MeterRow) => toast.info(`Inspection queued for ${row.unit} at ${row.site}`) },
    { label: "Open site", onClick: (row: MeterRow) => navigate(`/portfolio/sites/${encodeURIComponent(row.site)}`) },
  ];

  return (
    <div className="space-y-section pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-0">
      <div className="space-y-2.5">
        <PortfolioBillingCycleContext />
        <p className="text-small leading-6 text-text-token-secondary">
          Meter health, read freshness, and STS readiness for {getPortfolioBillingCycleContextLabel(billingCycle)}.
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-component lg:grid-cols-4">
        <KPICard label="Total Meters" value={String(filtered.length)} trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" />
        <KPICard
          label="Online"
          value={String(online)}
          subtitle={`Out of ${filtered.length} visible meters`}
          trendDirection="flat"
          trendValue="0"
          trendPeriod="current view"
          variant="success"
        />
        <KPICard
          label="Offline"
          value={String(offline)}
          subtitle="Critical offline meters"
          trendDirection="flat"
          trendValue="0"
          trendPeriod="current view"
          variant="critical"
        />
        <KPICard
          label="Utility Breakdown"
          value={`${electricityCount} / ${waterCount} / ${gasCount}`}
          subtitle="Electricity / Water / Gas"
          trendDirection="flat"
          trendValue="0"
          trendPeriod="current view"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <Select value={siteFilter} onValueChange={setSiteFilter}>
          <SelectTrigger className={`w-full sm:w-48 ${selectClass}`}><SelectValue placeholder="All Sites" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Sites</SelectItem>
            {sites.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className={`w-full sm:w-40 ${selectClass}`}><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Electricity">Electricity</SelectItem>
            <SelectItem value="Water">Water</SelectItem>
            <SelectItem value="Gas">Gas</SelectItem>
          </SelectContent>
        </Select>
        <Select value={healthFilter} onValueChange={setHealthFilter}>
          <SelectTrigger className={`w-full sm:w-36 ${selectClass}`}><SelectValue placeholder="All Health" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Health</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Warning">Warning</SelectItem>
            <SelectItem value="Critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={stsFilter} onValueChange={setStsFilter}>
          <SelectTrigger className={`w-full sm:w-32 ${selectClass}`}><SelectValue placeholder="All STS" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All STS</SelectItem>
            <SelectItem value="STS-1">STS-1</SelectItem>
            <SelectItem value="STS-2">STS-2</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Mobile meter list */}
      <div className="space-y-2.5 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-surface-border bg-surface-raised p-section text-center">
            <p className="text-body text-text-token-secondary">No data matches your filters</p>
          </div>
        ) : (
          filtered.map((meter) => (
            <div key={meter.meterId} className="rounded-xl border border-surface-border bg-surface-raised p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[0.66rem] uppercase tracking-[0.13em] text-text-token-disabled">Meter ID</p>
                  <p className="text-sm font-medium text-text-token-primary">{meter.meterId}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-overlay/70 px-2.5 py-1 text-[0.68rem] text-text-token-primary">
                  {typeIcon(meter.type)}
                  {meter.type}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.6rem] uppercase tracking-[0.12em] text-text-token-disabled">Site</p>
                  <p className="mt-0.5 text-xs text-text-token-primary">{meter.site}</p>
                </div>
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.6rem] uppercase tracking-[0.12em] text-text-token-disabled">Unit</p>
                  <p className="mt-0.5 text-xs text-text-token-primary">{meter.unit}</p>
                </div>
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.6rem] uppercase tracking-[0.12em] text-text-token-disabled">STS</p>
                  <Badge className={`${stsBadge(meter.stsVersion)} mt-1 text-[0.6rem]`}>{meter.stsVersion}</Badge>
                </div>
                <div className="rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                  <p className="text-[0.6rem] uppercase tracking-[0.12em] text-text-token-disabled">Health</p>
                  <Badge className={`${healthBadge(meter.health)} mt-1 text-[0.6rem]`}>{meter.health}</Badge>
                </div>
              </div>

              <div className="mt-2.5 rounded-md border border-surface-border/75 bg-surface-overlay/35 px-2.5 py-2">
                <p className="text-[0.6rem] uppercase tracking-[0.12em] text-text-token-disabled">Last Read</p>
                <p className={`mt-0.5 text-xs ${readColor(meter.lastRead)}`}>{meter.lastRead}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button size="sm" variant="outline" className="h-7 px-2.5 text-[0.68rem]" onClick={() => rowActions[0].onClick(meter)}>
                  View
                </Button>
                <Button size="sm" variant="outline" className="h-7 px-2.5 text-[0.68rem]" onClick={() => rowActions[1].onClick(meter)}>
                  Inspect
                </Button>
                <Button size="sm" className="h-7 px-2.5 text-[0.68rem]" onClick={() => rowActions[2].onClick(meter)}>
                  Open Site
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop table */}
      <DataTable
        className="hidden md:block"
        columns={columns}
        data={filtered}
        rowActions={rowActions}
      />
    </div>
  );
};

export default PortfolioMeters;
