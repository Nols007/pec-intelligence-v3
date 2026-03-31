import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import { Badge } from "@/components/ui/badge";
import { Building2, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SiteRow {
  name: string;
  status: string;
  activeMeters: number;
  balanceAvg: string;
  consumption: string;
  openAlerts: number;
  lastRead: string;
}

const siteData: SiteRow[] = [
  { name: "Sandton Office Park", status: "Active", activeMeters: 12, balanceAvg: "R 480", consumption: "4,200 kWh", openAlerts: 3, lastRead: "1h ago" },
  { name: "Greenfields Complex", status: "Active", activeMeters: 8, balanceAvg: "R 320", consumption: "2,100 kWh", openAlerts: 1, lastRead: "2h ago" },
  { name: "Rosebank Heights", status: "Active", activeMeters: 6, balanceAvg: "R 210", consumption: "1,800 kWh", openAlerts: 2, lastRead: "14h ago" },
  { name: "Parkview Estate", status: "Active", activeMeters: 4, balanceAvg: "R 560", consumption: "980 kWh", openAlerts: 0, lastRead: "3h ago" },
  { name: "Centurion Mall", status: "Maintenance", activeMeters: 10, balanceAvg: "R 140", consumption: "6,400 kWh", openAlerts: 1, lastRead: "6h ago" },
];

const PortfolioDashboard = () => {
  const navigate = useNavigate();

  const siteColumns: DataTableColumn<SiteRow>[] = [
    { key: "name", header: "SITE NAME", sortable: true },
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
        <span className={row.openAlerts > 0 ? "text-status-warning font-medium" : "text-text-token-secondary"}>
          {row.openAlerts > 0 && <AlertTriangle className="w-3 h-3 inline mr-1" />}{row.openAlerts}
        </span>
      ),
    },
    { key: "lastRead", header: "LAST READ", align: "center" },
  ];

  return (
    <FPageLayout
      kpiRow={<>
        <KPICard label="Sites Active" value="24" trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" icon={Building2} />
        <KPICard label="Collection Rate" value="94.2%" trendDirection="up" trendValue="1.4%" trendPeriod="previous billing cycle" variant="success" />
        <KPICard label="Alerts Active" value="7" trendDirection="up" trendValue="2" trendPeriod="last week" variant="warning" />
        <KPICard label="Efficiency Score" value="71" subtitle="out of 100" trendDirection="down" trendValue="3 pts" trendPeriod="previous billing cycle" />
      </>}
      primaryContent={
        <DataTable
          columns={siteColumns}
          data={siteData}
          rowActions={[
            { label: "View Site", onClick: (row) => navigate(`/portfolio/sites/${encodeURIComponent(row.name)}`) },
            { label: "Create Ticket", onClick: () => {} },
          ]}
        />
      }
      insightPanel={
        <InsightCard
          narratives={[
            "Sandton Office Park has 3 active alerts including 1 offline meter (MEL-0042, no read in 34 days). Collection rate across the portfolio improved to 94.2% after the Greenfields leak repair. Two STS-1 meters at Rosebank Heights require TID rollover before Q3.",
            "Portfolio-wide electricity consumption dropped 6% month-on-month, primarily driven by the Greenfields Complex repair. However, Centurion Mall consumption rose 14% — correlating with extended trading hours. Review tariff band allocation.",
          ]}
          suggestedActions={[
            { label: "Schedule Inspections" },
            { label: "Generate Report" },
          ]}
        />
      }
      detailSection={
        <div className="space-y-3">
          <p className="text-micro text-text-token-disabled">RECENT ALERTS</p>
          <AlertItem severity="critical" title="Meter offline — Sandton Office Park, Unit 7B" detail="No read in 34 days · MEL-0042 · STS-1 Legacy" meta="Escalated 12 Mar 2026" primaryAction={{ label: "Schedule Inspection" }} />
          <AlertItem severity="warning" title="Stale read — Rosebank Heights, Unit 3A" detail="Last read 14 days ago · MEL-0101 · STS-1" primaryAction={{ label: "View Meter" }} onDismiss={() => {}} />
          <AlertItem severity="warning" title="High consumption — Centurion Mall" detail="14% above baseline for current billing cycle · Extended trading hours detected" onDismiss={() => {}} />
        </div>
      }
    />
  );
};

export default PortfolioDashboard;
