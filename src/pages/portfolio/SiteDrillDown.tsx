import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AlertItem from "@/components/AlertItem";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import FPageLayout from "@/components/FPageLayout";
import { Badge } from "@/components/ui/badge";
import { useParams, useNavigate } from "react-router-dom";

interface UnitRow {
  unit: string;
  meterId: string;
  stsVersion: string;
  lastRead: string;
  health: string;
}

const unitData: UnitRow[] = [
  { unit: "Unit 7B", meterId: "MEL-0042", stsVersion: "STS-1", lastRead: "34 days", health: "Critical" },
  { unit: "Unit 8A", meterId: "MEL-0043", stsVersion: "STS-2", lastRead: "2h ago", health: "Active" },
  { unit: "Unit 9C", meterId: "MWL-0090", stsVersion: "—", lastRead: "4h ago", health: "Active" },
  { unit: "Unit 10D", meterId: "MEL-0044", stsVersion: "STS-2", lastRead: "1h ago", health: "Active" },
  { unit: "Unit 11A", meterId: "MEL-0045", stsVersion: "STS-1", lastRead: "7 days", health: "Warning" },
];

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

const SiteDrillDown = () => {
  const { siteName } = useParams();
  const name = decodeURIComponent(siteName || "Sandton Office Park");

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
          <KPICard label="Total Meters" value="12" trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" />
          <KPICard label="Active Meters" value="10" trendDirection="flat" trendValue="0" trendPeriod="previous billing cycle" variant="success" />
          <KPICard label="Avg Balance" value="R 480" trendDirection="down" trendValue="R 40" trendPeriod="previous billing cycle" />
          <KPICard label="Collection Rate" value="92%" trendDirection="up" trendValue="2%" trendPeriod="previous billing cycle" />
        </>}
        primaryContent={
          <DataTable
            columns={unitColumns}
            data={unitData}
            rowActions={[
              { label: "View Meter Details", onClick: () => {} },
              { label: "Schedule Inspection", onClick: () => {} },
            ]}
          />
        }
        insightPanel={
          <InsightCard
            narratives={[
              `${name} has 2 STS-1 legacy meters requiring TID rollover upgrades before Q3 2026. Unit 7B's meter (MEL-0042) has been offline for 34 days — likely a hardware fault. Scheduling a technician visit could resolve both issues in a single trip.`,
            ]}
            suggestedActions={[{ label: "Schedule Inspection" }, { label: "Export Site Report" }]}
          />
        }
        detailSection={
          <div className="space-y-3">
            <p className="text-micro text-text-token-disabled">SITE ALERTS</p>
            <AlertItem severity="critical" title="Meter offline — Unit 7B" detail="No read in 34 days · MEL-0042 · STS-1 Legacy" primaryAction={{ label: "Schedule Inspection" }} />
            <AlertItem severity="warning" title="STS-1 upgrade required — Unit 11A" detail="MEL-0045 requires TID rollover before Q3 2026" onDismiss={() => {}} primaryAction={{ label: "View Compliance" }} />
          </div>
        }
      />
    </div>
  );
};

export default SiteDrillDown;
