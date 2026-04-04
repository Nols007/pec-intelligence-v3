import { useEffect, useMemo, useState } from "react";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import AnnotationMarker from "@/components/AnnotationMarker";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useSearchParams } from "react-router-dom";
import { buildPortfolioIntelligence } from "@/pages/portfolio/intelligence";

interface BillingRow {
  site: string;
  type: string;
  period: string;
  amount: string;
  status: string;
}

const billingData: BillingRow[] = [
  { site: "Sandton Office Park", type: "Electricity", period: "Mar 2026", amount: "R 132,800", status: "Outstanding" },
  { site: "Sandton Office Park", type: "Water", period: "Mar 2026", amount: "R 28,400", status: "Outstanding" },
  { site: "Greenfields Complex", type: "Electricity", period: "Mar 2026", amount: "R 61,200", status: "Paid" },
  { site: "Greenfields Complex", type: "Water", period: "Mar 2026", amount: "R 17,500", status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Mar 2026", amount: "R 54,800", status: "Disputed" },
  { site: "Parkview Estate", type: "Electricity", period: "Mar 2026", amount: "R 38,600", status: "Paid" },
  { site: "Parkview Estate", type: "Gas", period: "Mar 2026", amount: "R 5,400", status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Mar 2026", amount: "R 194,600", status: "Outstanding" },
  { site: "Centurion Mall", type: "Water", period: "Mar 2026", amount: "R 46,800", status: "Paid" },
  { site: "Sandton Office Park", type: "Electricity", period: "Feb 2026", amount: "R 124,900", status: "Paid" },
  { site: "Centurion Mall", type: "Electricity", period: "Feb 2026", amount: "R 188,200", status: "Paid" },
  { site: "Greenfields Complex", type: "Electricity", period: "Feb 2026", amount: "R 58,900", status: "Paid" },
  { site: "Rosebank Heights", type: "Electricity", period: "Feb 2026", amount: "R 51,200", status: "Paid" },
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
  const [searchParams] = useSearchParams();
  const [siteFilter, setSiteFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const portfolioIntelligence = buildPortfolioIntelligence();

  const sites = useMemo(() => [...new Set(billingData.map((b) => b.site))], []);
  const selectedSite = siteFilter === "all"
    ? null
    : portfolioIntelligence.sites.find((site) => site.name === siteFilter) ?? null;
  const pageSummary = selectedSite
    ? selectedSite.name === "Sandton Office Park"
      ? `Highest operational risk, with ${selectedSite.openAlerts} open alerts, a 34-day stale read, and outstanding utility charges requiring follow-up.`
      : selectedSite.name === "Parkview Estate"
        ? "Lowest current portfolio risk, with no open alerts and paid billing lines supporting an improving trend."
      : selectedSite.name === "Centurion Mall"
          ? `Highest financial exposure in the portfolio, with ${selectedSite.balanceAvg} avg balance and the largest electricity charge in the current cycle.`
          : selectedSite.name === "Rosebank Heights"
            ? "Moderate risk, with a disputed electricity line and legacy meter exposure requiring review."
            : "Stable mid-tier exposure, with paid billing lines and limited alert pressure."
    : "Sandton Office Park drives the highest operational risk, Centurion Mall carries the highest financial exposure, and Parkview Estate remains the lowest current portfolio risk.";

  const filtered = billingData.filter((b) => {
    if (siteFilter !== "all" && b.site !== siteFilter) return false;
    if (typeFilter !== "all" && b.type !== typeFilter) return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    return true;
  });

  useEffect(() => {
    const siteParam = searchParams.get("site");
    if (!siteParam) {
      setSiteFilter("all");
      return;
    }

    setSiteFilter(sites.includes(siteParam) ? siteParam : "all");
  }, [searchParams, sites]);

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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-micro text-text-token-disabled">REPORT DESTINATION</p>
          <h2 className="text-heading">Billing</h2>
          <p className="text-small text-text-token-secondary">{pageSummary}</p>
        </div>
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
