import { useState } from "react";
import KPICard from "@/components/KPICard";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, Droplets, Flame } from "lucide-react";

interface MeterRow {
  meterId: string;
  site: string;
  unit: string;
  type: string;
  stsVersion: string;
  lastRead: string;
  health: string;
}

const allMeters: MeterRow[] = [
  { meterId: "MEL-0042", site: "Sandton Office Park", unit: "Unit 7B", type: "Electricity", stsVersion: "STS-1", lastRead: "34 days", health: "Critical" },
  { meterId: "MEL-0043", site: "Sandton Office Park", unit: "Unit 8A", type: "Electricity", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { meterId: "MWL-0088", site: "Greenfields Complex", unit: "Unit 23", type: "Water", stsVersion: "—", lastRead: "6h ago", health: "Active" },
  { meterId: "MEL-0101", site: "Rosebank Heights", unit: "Unit 3A", type: "Electricity", stsVersion: "STS-1", lastRead: "14 days", health: "Warning" },
  { meterId: "MEL-0044", site: "Sandton Office Park", unit: "Unit 9C", type: "Electricity", stsVersion: "STS-2", lastRead: "1h ago", health: "Active" },
  { meterId: "MWL-0091", site: "Parkview Estate", unit: "Unit 1A", type: "Water", stsVersion: "—", lastRead: "3h ago", health: "Active" },
  { meterId: "MGA-0003", site: "Parkview Estate", unit: "Unit 2B", type: "Gas", stsVersion: "—", lastRead: "12h ago", health: "Active" },
  { meterId: "MEL-0045", site: "Sandton Office Park", unit: "Unit 11A", type: "Electricity", stsVersion: "STS-1", lastRead: "7 days", health: "Warning" },
  { meterId: "MEL-0102", site: "Centurion Mall", unit: "Store 4", type: "Electricity", stsVersion: "STS-2", lastRead: "30 min ago", health: "Active" },
  { meterId: "MWL-0095", site: "Centurion Mall", unit: "Store 8", type: "Water", stsVersion: "—", lastRead: "2h ago", health: "Active" },
];

const typeIcon = (type: string) => {
  if (type === "Electricity") return <Zap className="w-3 h-3 inline mr-1" />;
  if (type === "Water") return <Droplets className="w-3 h-3 inline mr-1" />;
  return <Flame className="w-3 h-3 inline mr-1" />;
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

const PortfolioMeters = () => {
  const [siteFilter, setSiteFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [healthFilter, setHealthFilter] = useState("all");
  const [stsFilter, setStsFilter] = useState("all");

  const sites = [...new Set(allMeters.map((m) => m.site))];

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
    { key: "type", header: "TYPE", render: (row) => <span>{typeIcon(row.type)}{row.type}</span> },
    {
      key: "stsVersion", header: "STS", render: (row) => (
        <Badge className={row.stsVersion === "STS-1"
          ? "bg-status-warning/15 text-status-warning border-status-warning/30 text-[0.6rem]"
          : row.stsVersion === "STS-2"
            ? "bg-status-success/15 text-status-success border-status-success/30 text-[0.6rem]"
            : "bg-surface-overlay text-text-token-disabled border-surface-border text-[0.6rem]"
        }>{row.stsVersion}</Badge>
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

  const online = filtered.filter((m) => m.health === "Active").length;
  const offline = filtered.filter((m) => m.health === "Critical").length;
  const sts1 = filtered.filter((m) => m.stsVersion === "STS-1").length;

  const selectClass = "bg-surface-raised border-surface-border text-sm h-9";

  return (
    <div className="space-y-section">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-component">
        <KPICard label="Total Meters" value={String(filtered.length)} trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" />
        <KPICard label="Online" value={`${Math.round((online / filtered.length) * 100)}%`} trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" variant="success" />
        <KPICard label="Offline" value={String(offline)} trendDirection="up" trendValue="1" trendPeriod="last week" variant="critical" />
        <KPICard label="STS-1 Legacy" value={String(sts1)} trendDirection="flat" trendValue="0" trendPeriod="—" variant="warning" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={siteFilter} onValueChange={setSiteFilter}>
          <SelectTrigger className={`w-48 ${selectClass}`}><SelectValue placeholder="All Sites" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Sites</SelectItem>
            {sites.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className={`w-40 ${selectClass}`}><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Electricity">Electricity</SelectItem>
            <SelectItem value="Water">Water</SelectItem>
            <SelectItem value="Gas">Gas</SelectItem>
          </SelectContent>
        </Select>
        <Select value={healthFilter} onValueChange={setHealthFilter}>
          <SelectTrigger className={`w-36 ${selectClass}`}><SelectValue placeholder="All Health" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Health</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Warning">Warning</SelectItem>
            <SelectItem value="Critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={stsFilter} onValueChange={setStsFilter}>
          <SelectTrigger className={`w-32 ${selectClass}`}><SelectValue placeholder="All STS" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All STS</SelectItem>
            <SelectItem value="STS-1">STS-1</SelectItem>
            <SelectItem value="STS-2">STS-2</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        rowActions={[
          { label: "View Meter Details", onClick: () => {} },
          { label: "Schedule Inspection", onClick: () => {} },
          { label: "View Site", onClick: () => {} },
        ]}
      />
    </div>
  );
};

export default PortfolioMeters;
