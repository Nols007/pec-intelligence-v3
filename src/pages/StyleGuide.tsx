import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Droplets, Flame, AlertTriangle, CheckCircle, Info, XCircle, Sparkles } from "lucide-react";
import KPICard from "@/components/KPICard";
import AlertItem from "@/components/AlertItem";
import InsightCard from "@/components/InsightCard";
import UtilityMeter from "@/components/UtilityMeter";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import AnnotationMarker from "@/components/AnnotationMarker";
import FPageLayout from "@/components/FPageLayout";

const ColorSwatch = ({ label, tokenName, className }: { label: string; tokenName: string; className: string }) => (
  <div className="flex flex-col items-center gap-2">
    <div className={`w-16 h-16 rounded-lg border border-surface-border ${className}`} />
    <span className="text-micro text-text-token-secondary">{label}</span>
    <span className="text-small">{tokenName}</span>
  </div>
);

// Sample data for DataTable
interface MeterRow { id: string; site: string; type: string; lastRead: string; health: string; status: string }
const sampleMeters: MeterRow[] = [
  { id: "MEL-0042", site: "Riverside Complex", type: "Electricity", lastRead: "342 kWh", health: "Good", status: "Active" },
  { id: "MWA-0018", site: "Riverside Complex", type: "Water", lastRead: "18.4 kL", health: "Good", status: "Active" },
  { id: "MEL-0099", site: "Block C, Unit 7", type: "Electricity", lastRead: "—", health: "Offline", status: "Alert" },
  { id: "MGA-0003", site: "Parkview Estate", type: "Gas", lastRead: "1.2 GJ", health: "Good", status: "Active" },
];
const meterColumns: DataTableColumn<MeterRow>[] = [
  { key: "id", header: "METER ID", sortable: true },
  { key: "site", header: "SITE", sortable: true },
  { key: "type", header: "TYPE" },
  { key: "lastRead", header: "LAST READ" },
  { key: "health", header: "HEALTH" },
  { key: "status", header: "STATUS", render: (row) => (
    <Badge className={row.status === "Active"
      ? "bg-status-success/15 text-status-success border-status-success/30"
      : "bg-status-critical/15 text-status-critical border-status-critical/30"
    }>{row.status}</Badge>
  )},
];

const sampleAnnotations = [
  { title: "Connector Identity Resolution", complexity: "high" as const, description: "When multiple billing systems reference the same physical meter with different IDs, the platform needs a resolution strategy. Options: deterministic hash matching, manual mapping table, or AI-assisted fuzzy matching." },
  { title: "Reporting Normalisation", complexity: "critical" as const, description: "Different municipalities report consumption in different units and billing periods. The normalisation layer must handle unit conversion, period alignment, and partial-period proration without losing source fidelity." },
  { title: "STS-1 Deprecation Timeline", complexity: "medium" as const, description: "Post-TID rollover, STS-1 prepaid meters require firmware updates. The platform must track STS generation per meter and surface compliance deadlines to property managers." },
];

const insightNarratives = [
  "Unit 4B's electricity consumption spiked 38% this week, correlating with a faulty geyser timer identified on meter MEL-0042. Estimated monthly cost impact: R 420. Scheduling an inspection could save R 5,040 annually.",
  "Water consumption across Riverside Complex dropped 15% after the leak in Block A was repaired. Three units are now below the municipal average. Consider applying for the City of Cape Town rebate programme.",
  "Gas meter MGA-0003 at Parkview Estate has shown consistent 2% month-on-month increases for 6 months. This pattern typically indicates calibration drift — recommend scheduling a technician visit before winter peak.",
];

const StyleGuide = () => {
  return (
    <div className="min-h-screen bg-surface-base text-text-token-primary p-page">
      <AnnotationMarker annotations={sampleAnnotations} />

      <div className="max-w-6xl mx-auto space-y-section">
        {/* Header */}
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-accent-brand" />
            <h1 className="text-display">PEC Intelligence</h1>
          </div>
          <p className="text-text-token-secondary text-body max-w-2xl">
            Design system & component library — all tokens, typography, and canonical components visualised for review.
          </p>
        </header>

        {/* ══════════ DESIGN TOKENS ══════════ */}
        <div className="border-b border-surface-border pb-2">
          <h2 className="text-heading text-accent-brand">Design Tokens</h2>
        </div>

        {/* Surfaces */}
        <section className="space-y-component">
          <h2 className="text-heading">Surface Hierarchy</h2>
          <p className="text-small">Depth through lightness progression, not shadows.</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-component">
            {[
              { label: "Base (Level 0)", token: "--surface-base", bg: "bg-surface-base", desc: "Page canvas" },
              { label: "Raised (Level 1)", token: "--surface-raised", bg: "bg-surface-raised", desc: "Cards, panels" },
              { label: "Overlay (Level 2)", token: "--surface-overlay", bg: "bg-surface-overlay", desc: "Modals, dropdowns" },
              { label: "Border", token: "--surface-border", bg: "bg-surface-border", desc: "Dividers, outlines" },
            ].map((s) => (
              <div key={s.token} className={`${s.bg} rounded-lg p-card-pad border border-surface-border`}>
                <p className="text-subhead">{s.label}</p>
                <p className="text-small mt-1">{s.desc}</p>
                <p className="text-micro mt-2 text-text-token-disabled">{s.token}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Status + Accent Colors */}
        <section className="space-y-component">
          <h2 className="text-heading">Colour Palette</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-section">
            <div>
              <p className="text-subhead mb-4">Status Colours</p>
              <div className="flex flex-wrap gap-6">
                <ColorSwatch label="CRITICAL" tokenName="--status-critical" className="bg-status-critical" />
                <ColorSwatch label="WARNING" tokenName="--status-warning" className="bg-status-warning" />
                <ColorSwatch label="SUCCESS" tokenName="--status-success" className="bg-status-success" />
                <ColorSwatch label="INFO" tokenName="--status-info" className="bg-status-info" />
              </div>
            </div>
            <div>
              <p className="text-subhead mb-4">Accent Colours</p>
              <div className="flex flex-wrap gap-6">
                <ColorSwatch label="BRAND" tokenName="--accent-primary" className="bg-accent-brand" />
                <ColorSwatch label="ENERGY" tokenName="--accent-secondary" className="bg-accent-energy" />
              </div>
            </div>
            <div>
              <p className="text-subhead mb-4">Button Colours</p>
              <div className="flex flex-wrap gap-6">
                <ColorSwatch label="PRIMARY" tokenName="--button-primary" className="bg-button-primary" />
                <ColorSwatch label="HOVER" tokenName="--button-primary-hover" className="bg-button-primary-hover" />
                <ColorSwatch label="FOREGROUND" tokenName="--button-primary-fg" className="bg-button-primary-foreground" />
              </div>
            </div>
          </div>
        </section>

        {/* Text + Typography */}
        <section className="space-y-component">
          <h2 className="text-heading">Typography & Text Hierarchy</h2>
          <Card className="p-card-pad space-y-6 bg-surface-raised border-surface-border">
            <div><span className="text-micro text-text-token-disabled">DISPLAY</span><p className="text-display mt-1">R 12,480<span className="text-text-token-secondary text-heading">.00</span></p></div>
            <div><span className="text-micro text-text-token-disabled">HEADING</span><p className="text-heading mt-1">Monthly Consumption Overview</p></div>
            <div><span className="text-micro text-text-token-disabled">SUBHEAD</span><p className="text-subhead mt-1">Electricity usage by unit</p></div>
            <div><span className="text-micro text-text-token-disabled">BODY</span><p className="text-body mt-1">Your electricity consumption for February 2025 was 342 kWh, a 12% decrease compared to the previous month.</p></div>
            <div><span className="text-micro text-text-token-disabled">SMALL</span><p className="text-small mt-1">Last updated 14 Mar 2025 · MEL-0042</p></div>
            <div><span className="text-micro text-text-token-disabled">MICRO</span><p className="text-micro mt-1 text-text-token-primary">ACTIVE · STS-2 COMPLIANT</p></div>
          </Card>
        </section>

        {/* Spacing */}
        <section className="space-y-component">
          <h2 className="text-heading">Spacing System</h2>
          <p className="text-small">4px base unit — all spacing is multiples of 4.</p>
          <div className="space-y-3">
            {[
              { label: "Component Gap", size: "16px (4×4)" },
              { label: "Section Gap", size: "32px (4×8)" },
              { label: "Page Margin", size: "40px (4×10)" },
              { label: "Mobile Margin", size: "16px (4×4)" },
              { label: "Card Padding", size: "24px (4×6)" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-4">
                <span className="text-micro text-text-token-disabled w-32">{s.label}</span>
                <div className="bg-accent-brand/30 rounded" style={{ width: s.size.split("(")[0].trim(), height: "12px" }} />
                <span className="text-small">{s.size}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════ COMPONENT LIBRARY ══════════ */}
        <div className="border-b border-surface-border pb-2 pt-section">
          <h2 className="text-heading text-accent-brand">Component Library</h2>
        </div>

        {/* 1. KPICard */}
        <section className="space-y-component">
          <h2 className="text-heading">1. KPICard</h2>
          <p className="text-small">One metric per card. Delta shows direction, percentage, and period.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-component">
            <KPICard label="Total Spend" value="R 1,820" subtitle="ZAR for current billing cycle" trendDirection="down" trendValue="12%" trendPeriod="previous billing cycle" icon={Zap} />
            <KPICard label="Electricity" value="342" unit="kWh" trendDirection="down" trendValue="12%" trendPeriod="previous billing cycle" icon={Zap} variant="success" />
            <KPICard label="Water Usage" value="18.4" unit="kL" trendDirection="up" trendValue="3%" trendPeriod="previous billing cycle" icon={Droplets} variant="warning" />
            <KPICard label="Meter Alerts" value="2" trendDirection="up" trendValue="1" trendPeriod="last week" variant="critical" />
          </div>
        </section>

        {/* 2. AlertItem */}
        <section className="space-y-component">
          <h2 className="text-heading">2. AlertItem</h2>
          <p className="text-small">Structured alerts — What happened + Where + Action. Parseable in under 5 seconds.</p>
          <div className="space-y-3 max-w-2xl">
            <AlertItem severity="critical" title="Meter offline — Block C, Unit 7" detail="No read in 34 days · MEL-0042" meta="Escalated 12 Mar 2025" primaryAction={{ label: "Schedule Inspection" }} />
            <AlertItem severity="warning" title="Unusual water spike — Riverside Complex" detail="Unit 2A consumption 240% above baseline · MWA-0018" onDismiss={() => {}} primaryAction={{ label: "Notify Tenant" }} />
            <AlertItem severity="opportunity" title="Rebate eligible — Parkview Estate" detail="3 units qualify for City of Cape Town water rebate programme" onDismiss={() => {}} primaryAction={{ label: "Start Application" }} />
            <AlertItem severity="info" title="System maintenance scheduled" detail="Billing sync paused 20 Mar 2025, 02:00–04:00 SAST" onDismiss={() => {}} />
          </div>
        </section>

        {/* 3. InsightCard */}
        <section className="space-y-component">
          <h2 className="text-heading">3. InsightCard (AI Panel)</h2>
          <p className="text-small">✦ Intelligence layer — 2–4 sentence narratives with specific, consequential actions. Click "Regenerate" to cycle.</p>
          <div className="max-w-2xl">
            <InsightCard
              narratives={insightNarratives}
              suggestedActions={[
                { label: "Schedule Inspection" },
                { label: "Notify Tenants" },
                { label: "Generate Report" },
              ]}
            />
          </div>
        </section>

        {/* 4. UtilityMeter */}
        <section className="space-y-component">
          <h2 className="text-heading">4. UtilityMeter</h2>
          <p className="text-small">Three instances always appear together. Gas shows empty state when not connected.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-component">
            <UtilityMeter type="electricity" value="342" cost="680" trendDirection="down" trendValue="12%" />
            <UtilityMeter type="water" value="18.4" cost="245" trendDirection="up" trendValue="3%" alertText="See alert" />
            <UtilityMeter type="gas" connected={false} />
          </div>
        </section>

        {/* 5. DataTable */}
        <section className="space-y-component">
          <h2 className="text-heading">5. DataTable</h2>
          <p className="text-small">Sortable columns, row overflow menu, status far-right, sticky header.</p>
          <DataTable
            columns={meterColumns}
            data={sampleMeters}
            rowActions={[
              { label: "View Details", onClick: () => {} },
              { label: "Create Ticket", onClick: () => {} },
            ]}
          />
          <p className="text-micro text-text-token-disabled mt-2">EMPTY STATE:</p>
          <DataTable columns={meterColumns} data={[]} emptyMessage="No meters match your filters" emptyCta={{ label: "Clear Filters", onClick: () => {} }} />
        </section>

        {/* 6. AnnotationMarker */}
        <section className="space-y-component">
          <h2 className="text-heading">6. AnnotationMarker</h2>
          <p className="text-small">Click the floating badge in the top-right corner → slide-in drawer with design decisions and complexity bars. Non-blocking (Sheet, not Modal).</p>
        </section>

        {/* 7. F-Pattern Layout */}
        <section className="space-y-component">
          <h2 className="text-heading">7. F-Pattern Page Layout</h2>
          <p className="text-small">KPI row → Primary content + AI insight → Detail table. Priority-encoded layout.</p>
          <Card className="p-card-pad bg-surface-raised border-surface-border">
            <FPageLayout
              kpiRow={<>
                <KPICard label="Total Spend" value="R 4,820" trendDirection="down" trendValue="8%" trendPeriod="previous billing cycle" />
                <KPICard label="Electricity" value="1,240" unit="kWh" trendDirection="down" trendValue="5%" trendPeriod="previous billing cycle" />
                <KPICard label="Water" value="42" unit="kL" trendDirection="up" trendValue="2%" trendPeriod="previous billing cycle" />
                <KPICard label="Alerts" value="3" trendDirection="up" trendValue="1" trendPeriod="last week" variant="warning" />
              </>}
              primaryContent={
                <Card className="p-card-pad bg-surface-overlay border-surface-border h-48 flex items-center justify-center">
                  <p className="text-text-token-disabled text-body">Primary Chart Area</p>
                </Card>
              }
              insightPanel={
                <InsightCard narratives={[insightNarratives[0]]} suggestedActions={[{ label: "Schedule Inspection" }]} />
              }
              detailSection={
                <DataTable columns={meterColumns} data={sampleMeters} rowActions={[{ label: "View", onClick: () => {} }]} />
              }
            />
          </Card>
        </section>

        {/* Buttons & Badges (kept from original) */}
        <section className="space-y-component">
          <h2 className="text-heading">Base Components</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-subhead mb-3">Buttons</h3>
              <div className="flex flex-wrap gap-3">
                <Button>Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </div>
            <div>
              <h3 className="text-subhead mb-3">Status Badges</h3>
              <div className="flex flex-wrap gap-3">
                <Badge className="bg-status-critical/15 text-status-critical border-status-critical/30 hover:bg-status-critical/20"><XCircle className="w-3 h-3 mr-1" /> Critical</Badge>
                <Badge className="bg-status-warning/15 text-status-warning border-status-warning/30 hover:bg-status-warning/20"><AlertTriangle className="w-3 h-3 mr-1" /> Warning</Badge>
                <Badge className="bg-status-success/15 text-status-success border-status-success/30 hover:bg-status-success/20"><CheckCircle className="w-3 h-3 mr-1" /> Success</Badge>
                <Badge className="bg-status-info/15 text-status-info border-status-info/30 hover:bg-status-info/20"><Info className="w-3 h-3 mr-1" /> Info</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-section border-t border-surface-border">
          <p className="text-small">PEC Intelligence — Design System v1.0 + Component Library · Dark Theme (default)</p>
        </footer>
      </div>
    </div>
  );
};

export default StyleGuide;
