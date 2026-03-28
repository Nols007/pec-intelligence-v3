import { useState } from "react";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import AnnotationMarker from "@/components/AnnotationMarker";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface BillingRow {
  site: string;
  type: string;
  period: string;
  amount: string;
  status: string;
}

const billingData: BillingRow[] = [
  { site: "Sandton Office Park", type: "Electricity", period: "Mar 2026", amount: "R 12,400", status: "Outstanding" },
  { site: "Sandton Office Park", type: "Water", period: "Mar 2026", amount: "R 3,200", status: "Outstanding" },
  { site: "Greenfields Complex", type: "Electricity", period: "Mar 2026", amount: "R 6,800", status: "Paid" },
  { site: "Greenfields Complex", type: "Water", period: "Mar 2026", amount: "R 1,800", status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Mar 2026", amount: "R 5,400", status: "Disputed" },
  { site: "Parkview Estate", type: "Electricity", period: "Mar 2026", amount: "R 2,100", status: "Paid" },
  { site: "Parkview Estate", type: "Gas", period: "Mar 2026", amount: "R 480", status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Mar 2026", amount: "R 18,900", status: "Outstanding" },
  { site: "Centurion Mall", type: "Water", period: "Mar 2026", amount: "R 4,100", status: "Paid" },
  { site: "Sandton Office Park", type: "Electricity", period: "Feb 2026", amount: "R 11,800", status: "Paid" },
  { site: "Greenfields Complex", type: "Electricity", period: "Feb 2026", amount: "R 7,200", status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Feb 2026", amount: "R 5,100", status: "Paid" },
];

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    Paid: "bg-status-success/15 text-status-success border-status-success/30",
    Outstanding: "bg-status-warning/15 text-status-warning border-status-warning/30",
    Disputed: "bg-status-critical/15 text-status-critical border-status-critical/30",
  };
  return map[s] || map.Paid;
};

const BillingReports = () => {
  const [siteFilter, setSiteFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const sites = [...new Set(billingData.map((b) => b.site))];

  const filtered = billingData.filter((b) => {
    if (siteFilter !== "all" && b.site !== siteFilter) return false;
    if (typeFilter !== "all" && b.type !== typeFilter) return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    return true;
  });

  const columns: DataTableColumn<BillingRow>[] = [
    { key: "site", header: "SITE", sortable: true },
    { key: "type", header: "TYPE", align: "center" },
    { key: "period", header: "PERIOD", sortable: true, align: "center" },
    { key: "amount", header: "AMOUNT", sortable: true, align: "center" },
    {
      key: "status", header: "STATUS", align: "center", render: (row) => (
        <Badge className={`${statusBadge(row.status)} text-[0.6rem]`}>{row.status}</Badge>
      ),
    },
  ];

  const selectClass = "bg-surface-raised border-surface-border text-sm h-9";

  return (
    <div className="space-y-section">
      {/* Export row */}
      <div className="flex items-center justify-between">
        <h2 className="text-heading">Billing & Reports</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => toast.info("CSV download — mock")}>
            <Download className="w-3.5 h-3.5 mr-1.5" /> Download CSV
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast.info("PDF download — mock")}>
            <Download className="w-3.5 h-3.5 mr-1.5" /> Download PDF
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" onClick={() => toast.info("IFRS S2 export — mock")}>
                <FileText className="w-3.5 h-3.5 mr-1.5" /> IFRS S2 Export
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              IFRS S2 Scope 2 export requires electricity consumption to be mapped to grid emission factors. Downstream dependency of the Reporting Semantic Layer.
            </TooltipContent>
          </Tooltip>
        </div>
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
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className={`w-36 ${selectClass}`}><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Paid">Paid</SelectItem>
            <SelectItem value="Outstanding">Outstanding</SelectItem>
            <SelectItem value="Disputed">Disputed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable columns={columns} data={filtered} />

      {/* IFRS annotation */}
      <AnnotationMarker
        annotations={[
          {
            title: "IFRS S2 Scope 2 Reporting",
            complexity: "critical" as const,
            description: "IFRS S2 Scope 2 export requires electricity consumption to be mapped to grid emission factors. This is a downstream dependency of the Reporting Semantic Layer.",
          },
        ]}
      />
    </div>
  );
};

export default BillingReports;
