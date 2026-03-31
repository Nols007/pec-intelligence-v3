import { useState, useMemo } from "react";
import KPICard from "@/components/KPICard";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Zap, Wifi, WifiOff, Clock, Cpu, Wrench } from "lucide-react";
import { toast } from "sonner";

interface MeterRow {
  meterId: string;
  client: string;
  site: string;
  unit: string;
  type: string;
  sts: string;
  lastRead: string;
  health: string;
  alerts: number;
}

const generateMeters = (): MeterRow[] => {
  const clients = ["City of Johannesburg", "Eskom Holdings", "Tshwane Metro", "Cape Town CBD", "eThekwini Water", "Mangaung Metro"];
  const sites = ["Sandton Office Park", "Greenfields Complex", "Rosebank Heights", "Centurion Mall", "Parkview Estate", "Midrand Hub", "Pretoria Central", "Durban Point"];
  const types = ["Electricity", "Water", "Gas"];
  const stsVersions = ["STS-2", "STS-2", "STS-2", "STS-1"]; // 75% STS-2
  const healths = ["Active", "Active", "Active", "Active", "Active", "Stale", "Offline", "Critical"];
  const lastReads = ["2 min ago", "15 min ago", "1h ago", "3h ago", "1 day ago", "3 days ago", "7 days ago", "14 days ago", "34 days ago"];

  return Array.from({ length: 30 }, (_, i) => ({
    meterId: `M${["EL", "WL", "GL"][i % 3]}-${String(1000 + i).padStart(4, "0")}`,
    client: clients[i % clients.length],
    site: sites[i % sites.length],
    unit: `Unit ${Math.floor(i / 2) + 1}${String.fromCharCode(65 + (i % 4))}`,
    type: types[i % 3],
    sts: stsVersions[i % stsVersions.length],
    lastRead: lastReads[i % lastReads.length],
    health: healths[i % healths.length],
    alerts: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
  }));
};

const meterData = generateMeters();

const healthBadge = (h: string) => {
  const map: Record<string, string> = {
    Active: "bg-status-success/15 text-status-success border-status-success/30",
    Stale: "bg-status-warning/15 text-status-warning border-status-warning/30",
    Offline: "bg-status-critical/15 text-status-critical border-status-critical/30",
    Critical: "bg-status-critical/15 text-status-critical border-status-critical/30",
  };
  return map[h] || map.Active;
};

const MeterStatus = () => {
  const [clientFilter, setClientFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [healthFilter, setHealthFilter] = useState("all");
  const [stsFilter, setStsFilter] = useState("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const clients = [...new Set(meterData.map((m) => m.client))];

  const filtered = useMemo(() => meterData.filter((m) => {
    if (clientFilter !== "all" && m.client !== clientFilter) return false;
    if (typeFilter !== "all" && m.type !== typeFilter) return false;
    if (healthFilter !== "all" && m.health !== healthFilter) return false;
    if (stsFilter !== "all" && m.sts !== stsFilter) return false;
    return true;
  }), [clientFilter, typeFilter, healthFilter, stsFilter]);

  const toggleSelect = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((_, i) => i)));
    }
  };

  const offlineCount = meterData.filter((m) => m.health === "Offline" || m.health === "Critical").length;
  const staleCount = meterData.filter((m) => m.health === "Stale").length;
  const sts1Count = meterData.filter((m) => m.sts === "STS-1").length;
  const onlineRate = (((meterData.length - offlineCount) / meterData.length) * 100).toFixed(1);

  const columns: DataTableColumn<MeterRow>[] = [
    {
      key: "_select", header: "", render: (row) => {
        const idx = filtered.indexOf(row);
        return (
          <Checkbox
            checked={selected.has(idx)}
            onCheckedChange={() => toggleSelect(idx)}
            className="border-surface-border"
          />
        );
      },
    },
    { key: "meterId", header: "METER ID", sortable: true },
    { key: "client", header: "CLIENT", sortable: true },
    { key: "site", header: "SITE" },
    { key: "unit", header: "UNIT" },
    { key: "type", header: "TYPE", align: "center" },
    {
      key: "sts", header: "STS", align: "center", render: (row) => (
        <Badge className={row.sts === "STS-1"
          ? "bg-status-warning/15 text-status-warning border-status-warning/30 text-[0.6rem]"
          : "bg-status-success/15 text-status-success border-status-success/30 text-[0.6rem]"
        }>{row.sts}</Badge>
      ),
    },
    { key: "lastRead", header: "LAST READ", sortable: true, align: "center" },
    {
      key: "health", header: "HEALTH", align: "center", render: (row) => (
        <Badge className={`${healthBadge(row.health)} text-[0.6rem]`}>{row.health}</Badge>
      ),
    },
    {
      key: "alerts", header: "ALERTS", sortable: true, align: "center", render: (row) => (
        <span className={row.alerts > 0 ? "text-status-warning font-medium" : "text-text-token-disabled"}>
          {row.alerts}
        </span>
      ),
    },
  ];

  const selectClass = "bg-surface-raised border-surface-border text-sm h-9";

  return (
    <div className="space-y-section">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-component">
        <KPICard label="Total Meters" value="218,420" trendDirection="up" trendValue="1,204" trendPeriod="last week" icon={Zap} />
        <KPICard label="Online Rate" value={`${onlineRate}%`} trendDirection="up" trendValue="0.1%" trendPeriod="yesterday" variant="success" icon={Wifi} />
        <KPICard label="Offline" value={String(offlineCount)} trendDirection="down" trendValue="3" trendPeriod="yesterday" variant="critical" icon={WifiOff} />
        <KPICard label="Stale >7 days" value={String(staleCount)} trendDirection="flat" trendValue="0" trendPeriod="last week" variant="warning" icon={Clock} />
        <KPICard label="STS-1 Legacy" value={String(sts1Count)} trendDirection="down" trendValue="80" trendPeriod="previous billing cycle" icon={Cpu} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Select value={clientFilter} onValueChange={setClientFilter}>
          <SelectTrigger className={`w-48 ${selectClass}`}><SelectValue placeholder="All Clients" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Clients</SelectItem>
            {clients.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className={`w-36 ${selectClass}`}><SelectValue placeholder="All Types" /></SelectTrigger>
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
            <SelectItem value="Stale">Stale</SelectItem>
            <SelectItem value="Offline">Offline</SelectItem>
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

        {selected.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-small text-text-token-secondary">{selected.size} selected</span>
            <Button size="sm" onClick={() => { toast.info(`Scheduling inspection for ${selected.size} meters — mock`); setSelected(new Set()); }}>
              <Wrench className="w-3.5 h-3.5 mr-1.5" /> Schedule Inspection
            </Button>
          </div>
        )}
      </div>

      {/* Bulk select header */}
      <div className="flex items-center gap-2 mb-1">
        <Checkbox
          checked={selected.size === filtered.length && filtered.length > 0}
          onCheckedChange={toggleAll}
          className="border-surface-border"
        />
        <span className="text-micro text-text-token-disabled">SELECT ALL ({filtered.length})</span>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        rowActions={[
          { label: "View Meter History", onClick: () => {} },
          { label: "Schedule Inspection", onClick: (row) => toast.info(`Inspection for ${row.meterId} — mock`) },
          { label: "View Client", onClick: () => {} },
          { label: "Escalate", onClick: (row) => toast.info(`${row.meterId} escalated — mock`) },
        ]}
      />
    </div>
  );
};

export default MeterStatus;
