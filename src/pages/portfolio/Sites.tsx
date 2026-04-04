import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { siteData, type SiteRow } from "@/pages/portfolio/siteData";

const PortfolioSites = () => {
  const navigate = useNavigate();

  const columns: DataTableColumn<SiteRow>[] = [
    { key: "name", header: "SITE", sortable: true },
    {
      key: "status",
      header: "STATUS",
      align: "center",
      render: (row) => (
        <Badge
          className={
            row.status === "Active"
              ? "bg-status-success/15 text-status-success border-status-success/30"
              : "bg-status-warning/15 text-status-warning border-status-warning/30"
          }
        >
          {row.status}
        </Badge>
      ),
    },
    { key: "activeMeters", header: "ACTIVE METERS", sortable: true, align: "center" },
    { key: "balanceAvg", header: "BALANCE AVG", sortable: true, align: "center" },
    { key: "consumption", header: "CONSUMPTION", sortable: true, align: "center" },
    {
      key: "openAlerts",
      header: "OPEN ALERTS",
      sortable: true,
      align: "center",
      render: (row) => (
        <span className={row.openAlerts > 0 ? "text-status-warning font-medium" : "text-text-token-secondary"}>
          {row.openAlerts > 0 && <AlertTriangle className="w-3 h-3 inline mr-1" />}
          {row.openAlerts}
        </span>
      ),
    },
    { key: "lastRead", header: "LAST READ", align: "center" },
  ];

  return (
    <div className="space-y-section">
      <h2 className="text-heading">Sites</h2>
      <DataTable
        columns={columns}
        data={siteData}
        rowActions={[
          { label: "Open site", onClick: (row) => navigate(`/portfolio/sites/${encodeURIComponent(row.name)}`) },
          { label: "Create Ticket", onClick: (row) => toast.info(`Ticket workflow coming soon for ${row.name}`) },
        ]}
      />
    </div>
  );
};

export default PortfolioSites;
