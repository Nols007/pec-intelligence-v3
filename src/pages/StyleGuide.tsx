import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Droplets, Flame, AlertTriangle, CheckCircle, Info, XCircle, Sparkles } from "lucide-react";

const ColorSwatch = ({ label, tokenName, className }: { label: string; tokenName: string; className: string }) => (
  <div className="flex flex-col items-center gap-2">
    <div className={`w-16 h-16 rounded-lg border border-surface-border ${className}`} />
    <span className="text-micro text-text-token-secondary">{label}</span>
    <span className="text-small">{tokenName}</span>
  </div>
);

const StyleGuide = () => {
  return (
    <div className="min-h-screen bg-surface-base text-text-token-primary p-page">
      <div className="max-w-6xl mx-auto space-y-section">
        {/* Header */}
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-accent-brand" />
            <h1 className="text-display">PEC Intelligence</h1>
          </div>
          <p className="text-text-token-secondary text-body max-w-2xl">
            Design system & style guide — all tokens, typography, and components visualised for review before building screens.
          </p>
        </header>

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

        {/* Status Colors */}
        <section className="space-y-component">
          <h2 className="text-heading">Status Colours</h2>
          <p className="text-small">Strict semantic meaning — never decorative.</p>
          <div className="flex flex-wrap gap-section">
            <ColorSwatch label="CRITICAL" tokenName="--status-critical" className="bg-status-critical" />
            <ColorSwatch label="WARNING" tokenName="--status-warning" className="bg-status-warning" />
            <ColorSwatch label="SUCCESS" tokenName="--status-success" className="bg-status-success" />
            <ColorSwatch label="INFO" tokenName="--status-info" className="bg-status-info" />
          </div>
        </section>

        {/* Accent Colors */}
        <section className="space-y-component">
          <h2 className="text-heading">Accent Colours</h2>
          <div className="flex flex-wrap gap-section">
            <ColorSwatch label="BRAND" tokenName="--accent-primary" className="bg-accent-brand" />
            <ColorSwatch label="ENERGY" tokenName="--accent-secondary" className="bg-accent-energy" />
          </div>
        </section>

        {/* Text Tokens */}
        <section className="space-y-component">
          <h2 className="text-heading">Text Hierarchy</h2>
          <Card className="p-card-pad space-y-4 bg-surface-raised border-surface-border">
            <p className="text-text-token-primary text-body">Primary — Main body text (off-white)</p>
            <p className="text-text-token-secondary text-body">Secondary — Labels, metadata</p>
            <p className="text-text-token-disabled text-body">Disabled — Inactive states</p>
          </Card>
        </section>

        {/* Typography Scale */}
        <section className="space-y-component">
          <h2 className="text-heading">Typography Scale</h2>
          <p className="text-small">Inter — variable weight, sole typeface. Tabular nums on all data.</p>
          <Card className="p-card-pad space-y-6 bg-surface-raised border-surface-border">
            <div>
              <span className="text-micro text-text-token-disabled">DISPLAY</span>
              <p className="text-display mt-1">R 12,480<span className="text-text-token-secondary text-heading">.00</span></p>
            </div>
            <div>
              <span className="text-micro text-text-token-disabled">HEADING</span>
              <p className="text-heading mt-1">Monthly Consumption Overview</p>
            </div>
            <div>
              <span className="text-micro text-text-token-disabled">SUBHEAD</span>
              <p className="text-subhead mt-1">Electricity usage by unit</p>
            </div>
            <div>
              <span className="text-micro text-text-token-disabled">BODY</span>
              <p className="text-body mt-1">Your electricity consumption for February 2025 was 342 kWh, a 12% decrease compared to the previous month.</p>
            </div>
            <div>
              <span className="text-micro text-text-token-disabled">SMALL</span>
              <p className="text-small mt-1">Last updated 14 Mar 2025 · MEL-0042</p>
            </div>
            <div>
              <span className="text-micro text-text-token-disabled">MICRO</span>
              <p className="text-micro mt-1 text-text-token-primary">ACTIVE · STS-2 COMPLIANT</p>
            </div>
          </Card>
        </section>

        {/* Spacing */}
        <section className="space-y-component">
          <h2 className="text-heading">Spacing System</h2>
          <p className="text-small">4px base unit — all spacing is multiples of 4.</p>
          <div className="space-y-3">
            {[
              { label: "Component Gap", token: "--space-component", size: "16px (4×4)" },
              { label: "Section Gap", token: "--space-section", size: "32px (4×8)" },
              { label: "Page Margin", token: "--space-page", size: "40px (4×10)" },
              { label: "Mobile Margin", token: "--space-mobile", size: "16px (4×4)" },
              { label: "Card Padding", token: "--space-card", size: "24px (4×6)" },
            ].map((s) => (
              <div key={s.token} className="flex items-center gap-4">
                <span className="text-micro text-text-token-disabled w-32">{s.label}</span>
                <div className="bg-accent-brand/30 rounded" style={{ width: s.size.split("(")[0].trim(), height: "12px" }} />
                <span className="text-small">{s.size}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Components Preview */}
        <section className="space-y-component">
          <h2 className="text-heading">Component Samples</h2>

          {/* Buttons */}
          <div className="space-y-3">
            <h3 className="text-subhead">Buttons</h3>
            <div className="flex flex-wrap gap-3">
              <Button>Primary Action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-3">
            <h3 className="text-subhead">Status Badges</h3>
            <div className="flex flex-wrap gap-3">
              <Badge className="bg-status-critical/15 text-status-critical border-status-critical/30 hover:bg-status-critical/20">
                <XCircle className="w-3 h-3 mr-1" /> Critical
              </Badge>
              <Badge className="bg-status-warning/15 text-status-warning border-status-warning/30 hover:bg-status-warning/20">
                <AlertTriangle className="w-3 h-3 mr-1" /> Warning
              </Badge>
              <Badge className="bg-status-success/15 text-status-success border-status-success/30 hover:bg-status-success/20">
                <CheckCircle className="w-3 h-3 mr-1" /> Success
              </Badge>
              <Badge className="bg-status-info/15 text-status-info border-status-info/30 hover:bg-status-info/20">
                <Info className="w-3 h-3 mr-1" /> Info
              </Badge>
            </div>
          </div>

          {/* Sample KPI Cards */}
          <div className="space-y-3">
            <h3 className="text-subhead">KPI Card Pattern</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-component">
              {[
                { icon: Zap, label: "Electricity", value: "342 kWh", trend: "-12%", trendColor: "text-status-success" },
                { icon: Droplets, label: "Water", value: "18.4 kL", trend: "+3%", trendColor: "text-status-warning" },
                { icon: Flame, label: "Gas", value: "1.2 GJ", trend: "0%", trendColor: "text-text-token-secondary" },
              ].map((kpi) => (
                <Card key={kpi.label} className="p-card-pad bg-surface-raised border-surface-border">
                  <div className="flex items-center gap-2 mb-3">
                    <kpi.icon className="w-4 h-4 text-accent-energy" />
                    <span className="text-micro text-text-token-secondary">{kpi.label.toUpperCase()}</span>
                  </div>
                  <p className="text-display tabular-nums">{kpi.value}</p>
                  <p className={`text-small mt-1 ${kpi.trendColor}`}>{kpi.trend} vs prev. month</p>
                </Card>
              ))}
            </div>
          </div>

          {/* AI Insight Sample */}
          <div className="space-y-3">
            <h3 className="text-subhead">AI Insight Pattern</h3>
            <Card className="p-card-pad bg-accent-brand/5 border-accent-brand/20">
              <div className="flex items-start gap-3">
                <span className="text-accent-brand text-lg">✦</span>
                <div className="space-y-2">
                  <p className="text-body">
                    Unit 4B's electricity consumption spiked 38% this week, correlating with a faulty geyser timer identified on meter MEL-0042. Estimated monthly cost impact: R 420.
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm">Schedule Inspection</Button>
                    <Button size="sm" variant="ghost">Read full analysis →</Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-section border-t border-surface-border">
          <p className="text-small">PEC Intelligence — Design System v1.0 · Dark Theme (default)</p>
        </footer>
      </div>
    </div>
  );
};

export default StyleGuide;
