import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import { Badge } from "@/components/ui/badge";
import { Radio, AlertTriangle, Zap, Scale, Cpu } from "lucide-react";

interface ClientRow {
  client: string;
  sites: number;
  meters: number;
  offlineMeters: number;
  openAlerts: number;
  collectionRate: string;
  lastSync: string;
}

const clientData: ClientRow[] = [
  { client: "City of Johannesburg", sites: 42, meters: 48200, offlineMeters: 34, openAlerts: 12, collectionRate: "91.4%", lastSync: "2 min ago" },
  { client: "Eskom Holdings", sites: 18, meters: 32100, offlineMeters: 22, openAlerts: 8, collectionRate: "94.1%", lastSync: "5 min ago" },
  { client: "Tshwane Metro", sites: 31, meters: 28400, offlineMeters: 18, openAlerts: 6, collectionRate: "88.7%", lastSync: "3 min ago" },
  { client: "Cape Town CBD", sites: 24, meters: 21800, offlineMeters: 12, openAlerts: 4, collectionRate: "96.2%", lastSync: "1 min ago" },
  { client: "eThekwini Water", sites: 15, meters: 18900, offlineMeters: 8, openAlerts: 2, collectionRate: "93.8%", lastSync: "4 min ago" },
  { client: "Mangaung Metro", sites: 22, meters: 16400, offlineMeters: 14, openAlerts: 5, collectionRate: "85.3%", lastSync: "12 min ago" },
  { client: "Nelson Mandela Bay", sites: 19, meters: 14200, offlineMeters: 9, openAlerts: 3, collectionRate: "90.1%", lastSync: "7 min ago" },
  { client: "Buffalo City", sites: 11, meters: 12600, offlineMeters: 6, openAlerts: 1, collectionRate: "92.6%", lastSync: "6 min ago" },
];

const columns: DataTableColumn<ClientRow>[] = [
  { key: "client", header: "CLIENT", sortable: true },
  { key: "sites", header: "SITES", sortable: true, align: "center" },
  { key: "meters", header: "METERS", sortable: true, align: "center", render: (row) => row.meters.toLocaleString() },
  {
    key: "offlineMeters", header: "OFFLINE", sortable: true, align: "center", render: (row) => (
      <span className={row.offlineMeters > 20 ? "text-status-critical font-medium" : row.offlineMeters > 10 ? "text-status-warning" : "text-text-token-secondary"}>
        {row.offlineMeters}
      </span>
    ),
  },
  {
    key: "openAlerts", header: "ALERTS", sortable: true, align: "center", render: (row) => (
      <span className={row.openAlerts > 5 ? "text-status-critical font-medium" : row.openAlerts > 0 ? "text-status-warning" : "text-text-token-secondary"}>
        {row.openAlerts > 0 && <AlertTriangle className="w-3 h-3 inline mr-1" />}{row.openAlerts}
      </span>
    ),
  },
  {
    key: "collectionRate", header: "COLLECTION", sortable: true, align: "center", render: (row) => {
      const rate = parseFloat(row.collectionRate);
      return <span className={rate < 90 ? "text-status-warning" : "text-status-success"}>{row.collectionRate}</span>;
    },
  },
  { key: "lastSync", header: "LAST SYNC", align: "center" },
];

const Watchdog = () => {
  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-component mb-section">
        <KPICard label="Active Meters" value="218,420" trendDirection="up" trendValue="1,204" trendPeriod="last week" icon={Zap} />
        <KPICard label="Unread >24h" value="143" trendDirection="down" trendValue="12" trendPeriod="yesterday" variant="warning" icon={Radio} />
        <KPICard label="Low Bal <R50" value="892" trendDirection="up" trendValue="34" trendPeriod="last week" variant="warning" icon={Scale} />
        <KPICard label="Disputes Open" value="34" trendDirection="flat" trendValue="0" trendPeriod="last week" icon={AlertTriangle} />
        <KPICard label="STS-1 Legacy" value="4,210" trendDirection="down" trendValue="80" trendPeriod="previous billing cycle" variant="critical" icon={Cpu} />
      </div>

      <p className="text-micro text-text-token-disabled mb-3">OPERATIONAL ALERTS</p>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-component mb-section items-start">
        <div className="space-y-3">
          <AlertItem severity="critical" title="Prepaid v1 connector offline — 4,210 meters affected" detail="File-based sync has not completed in 3 days · Legacy BMS dependency" meta="Auto-escalated 26 Mar 2026" primaryAction={{ label: "View Connector" }} />
          <AlertItem severity="critical" title="City of Joburg — 34 meters unreachable" detail="Cluster failure in Sandton substation · Affecting 3 sites" primaryAction={{ label: "Escalate to Field Ops" }} />
          <AlertItem severity="warning" title="Mangaung Metro collection rate below 90%" detail="85.3% for current billing cycle - down from 91.2% in previous billing cycle · 14 offline meters" primaryAction={{ label: "View Client" }} onDismiss={() => {}} />
          <AlertItem severity="warning" title="STS-1 TID rollover deadline approaching" detail="4,210 legacy meters require upgrade before Q3 2026 · 6 months remaining" onDismiss={() => {}} />
          <AlertItem severity="info" title="Cape Town CBD sync latency improved" detail="Average sync time reduced from 8min to 1min after infrastructure upgrade" onDismiss={() => {}} />
        </div>
        <InsightCard
          title="Operations Summary"
          narratives={[
            "The Prepaid v1 connector has been offline for 3 days, affecting 4,210 STS-1 legacy meters. This is the highest-priority infrastructure issue. City of Johannesburg has 34 unreachable meters clustered in Sandton — likely a substation-level fault requiring field dispatch. Mangaung Metro's collection rate dropped below 90% for the first time in 6 months, correlating with their 14 offline meters.",
            "System-wide, 99.93% of meters are online (218,277 of 218,420). The STS-1 legacy migration is 98.1% complete but the remaining 4,210 meters are the hardest to reach — rural and legacy infrastructure. TID rollover deadline is Q3 2026. Recommend prioritising Prepaid v1 connector restoration and Mangaung field dispatch this week.",
          ]}
          suggestedActions={[
            { label: "Restore Prepaid v1" },
            { label: "Dispatch Field Ops" },
            { label: "Generate Compliance Report" },
          ]}
        />
      </div>

      <div>
        <p className="text-micro text-text-token-disabled mb-3">CLIENT HEALTH</p>
        <DataTable
          columns={columns}
          data={clientData}
          rowActions={[
            { label: "View Client", onClick: () => {} },
            { label: "View Alerts", onClick: () => {} },
            { label: "Generate Report", onClick: () => {} },
          ]}
        />
      </div>
    </div>
  );
};

export default Watchdog;
