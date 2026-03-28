import { useState } from "react";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AnnotationMarker from "@/components/AnnotationMarker";
import { Cable, Plus, Download } from "lucide-react";
import { toast } from "sonner";

interface ConnectorRow {
  name: string;
  gen: number;
  type: string;
  lastSync: string;
  records: number;
  health: string;
}

const connectorData: ConnectorRow[] = [
  { name: "PEC Core v4", gen: 4, type: "API", lastSync: "2 min ago", records: 218420, health: "Healthy" },
  { name: "Legacy BMS v2", gen: 2, type: "DB", lastSync: "14h ago", records: 12310, health: "Stale" },
  { name: "Prepaid v1", gen: 1, type: "File", lastSync: "3 days ago", records: 4210, health: "Critical" },
];

interface SchemaField {
  source: string;
  normalised: string;
  status: "Mapped" | "Partial" | "Gap";
}

const schemaData: Record<string, SchemaField[]> = {
  "PEC Core v4": [
    { source: "account_id", normalised: "unit_id", status: "Mapped" },
    { source: "reading_period", normalised: "billing_period", status: "Mapped" },
    { source: "kwh_consumed", normalised: "electricity_kwh", status: "Mapped" },
    { source: "meter_serial", normalised: "meter_id", status: "Mapped" },
    { source: "site_code", normalised: "site_id", status: "Mapped" },
    { source: "tariff_code", normalised: "tariff_id", status: "Mapped" },
  ],
  "Legacy BMS v2": [
    { source: "ACCOUNT_NO", normalised: "unit_id", status: "Mapped" },
    { source: "CONS_PERIOD", normalised: "billing_period", status: "Mapped" },
    { source: "KW_TOTAL", normalised: "electricity_kwh", status: "Mapped" },
    { source: "METER_SER", normalised: "meter_id", status: "Partial" },
    { source: "PROP_REF", normalised: "(unmapped)", status: "Gap" },
    { source: "TARIFF_CD", normalised: "(unmapped)", status: "Gap" },
  ],
  "Prepaid v1": [
    { source: "mtr_no", normalised: "meter_id", status: "Mapped" },
    { source: "token_amt", normalised: "prepaid_amount", status: "Mapped" },
    { source: "vend_date", normalised: "transaction_date", status: "Mapped" },
    { source: "cust_ref", normalised: "(unmapped)", status: "Gap" },
    { source: "area_code", normalised: "(unmapped)", status: "Gap" },
    { source: "sts_ver", normalised: "sts_version", status: "Partial" },
  ],
};

const healthBadge = (h: string) => {
  const map: Record<string, string> = {
    Healthy: "bg-status-success/15 text-status-success border-status-success/30",
    Stale: "bg-status-warning/15 text-status-warning border-status-warning/30",
    Critical: "bg-status-critical/15 text-status-critical border-status-critical/30",
  };
  return map[h] || map.Healthy;
};

const statusIcon = (s: string) => {
  if (s === "Mapped") return "✓";
  if (s === "Partial") return "⚠";
  return "🔴";
};

const statusColor = (s: string) => {
  if (s === "Mapped") return "text-status-success";
  if (s === "Partial") return "text-status-warning";
  return "text-status-critical";
};

const ConnectorManager = () => {
  const [schemaOpen, setSchemaOpen] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<string | null>(null);

  const columns: DataTableColumn<ConnectorRow>[] = [
    {
      key: "name", header: "SYSTEM NAME", sortable: true, render: (row) => (
        <div className="flex items-center gap-2">
          <Cable className="w-4 h-4 text-text-token-disabled" />
          <span>{row.name}</span>
        </div>
      ),
    },
    { key: "gen", header: "GEN", align: "center", render: (row) => <Badge className="bg-surface-overlay text-text-token-secondary border-surface-border text-[0.6rem]">v{row.gen}</Badge> },
    { key: "type", header: "TYPE", align: "center" },
    {
      key: "lastSync", header: "LAST SYNC", align: "center", render: (row) => (
        <span className={row.health === "Critical" ? "text-status-critical" : row.health === "Stale" ? "text-status-warning" : "text-text-token-primary"}>
          {row.lastSync}
        </span>
      ),
    },
    { key: "records", header: "RECORDS", sortable: true, align: "center", render: (row) => row.records.toLocaleString() },
    {
      key: "health", header: "HEALTH", align: "center", render: (row) => (
        <Badge className={`${healthBadge(row.health)} text-[0.6rem]`}>{row.health}</Badge>
      ),
    },
  ];

  const schemaFields = selectedConnector ? schemaData[selectedConnector] || [] : [];
  const gaps = schemaFields.filter((f) => f.status === "Gap").length;

  const schemaColumns: DataTableColumn<SchemaField>[] = [
    { key: "source", header: "SOURCE FIELD" },
    { key: "normalised", header: "NORMALISED FIELD", render: (row) => (
      <span className={row.status === "Gap" ? "text-text-token-disabled italic" : ""}>{row.normalised}</span>
    )},
    {
      key: "status", header: "STATUS", align: "center", render: (row) => (
        <span className={statusColor(row.status)}>
          {statusIcon(row.status)} {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-section">
      <div className="flex items-center justify-between">
        <h2 className="text-heading">Connector Manager</h2>
        <Button size="sm" onClick={() => toast.info("Add system — mock")}>
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add System
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={connectorData}
        rowActions={[
          { label: "Test Connection", onClick: (row) => toast.success(`${row.name} — connection OK`) },
          { label: "View Schema Map", onClick: (row) => { setSelectedConnector(row.name); setSchemaOpen(true); } },
          { label: "Configure", onClick: () => toast.info("Configure — mock") },
          { label: "Pause", onClick: (row) => toast.info(`${row.name} paused — mock`) },
        ]}
      />

      {/* Schema Map Sheet */}
      <Sheet open={schemaOpen} onOpenChange={setSchemaOpen}>
        <SheetContent className="bg-surface-raised border-surface-border overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="text-text-token-primary flex items-center justify-between">
              <span>Schema Map: {selectedConnector}</span>
              <Button size="sm" variant="outline" onClick={() => toast.info("Schema export — mock")}>
                <Download className="w-3.5 h-3.5 mr-1.5" /> Export
              </Button>
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            <DataTable columns={schemaColumns} data={schemaFields} />
            {gaps > 0 && (
              <p className="text-small text-status-critical mt-4">
                🔴 {gaps} unmapped field{gaps > 1 ? "s" : ""} — identity resolution required before data can flow
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <AnnotationMarker
        annotations={[
          {
            title: "Connector Identity Resolution",
            complexity: "critical",
            description: "Each connected subsystem uses different identifiers (ACCOUNT_NO, account_id, mtr_no). Identity resolution is the process of mapping these heterogeneous identifiers to a single canonical entity model. Without it, data from different systems cannot be joined, deduplicated, or reconciled. This is the single hardest technical problem in utility data integration.",
          },
        ]}
      />
    </div>
  );
};

export default ConnectorManager;
