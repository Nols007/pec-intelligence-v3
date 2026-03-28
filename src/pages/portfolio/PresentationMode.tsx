import { useNavigate } from "react-router-dom";
import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import AnnotationMarker from "@/components/AnnotationMarker";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Building2, TrendingUp, AlertTriangle, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import pecLogo from "@/assets/pec-logo.png";

const PresentationMode = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-surface-base overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-surface-border">
        <Button variant="ghost" onClick={() => navigate("/portfolio")} className="text-text-token-secondary hover:text-text-token-primary">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>
        <div className="flex items-center gap-3">
          <img src={pecLogo} alt="PEC" className="h-8 w-auto" />
          <h1 className="text-heading">Executive Briefing</h1>
        </div>
        <Button size="sm" onClick={() => toast.info("IFRS S2 PDF export — mock")}>
          <FileText className="w-3.5 h-3.5 mr-1.5" /> Export IFRS S2 Report ↗
        </Button>
      </div>

      {/* Content — larger scale */}
      <div className="max-w-7xl mx-auto px-8 py-10 space-y-12">
        {/* KPIs — scaled up */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="transform scale-[1.05] origin-top-left">
            <KPICard label="Sites Active" value="24" trendDirection="flat" trendValue="0" trendPeriod="last month" icon={Building2} />
          </div>
          <div className="transform scale-[1.05] origin-top-left">
            <KPICard label="Collection Rate" value="94.2%" trendDirection="up" trendValue="1.4%" trendPeriod="last month" variant="success" icon={TrendingUp} />
          </div>
          <div className="transform scale-[1.05] origin-top-left">
            <KPICard label="Alerts Active" value="7" trendDirection="up" trendValue="2" trendPeriod="last week" variant="warning" icon={AlertTriangle} />
          </div>
          <div className="transform scale-[1.05] origin-top-left">
            <KPICard label="Efficiency Score" value="71" subtitle="out of 100" trendDirection="down" trendValue="3 pts" trendPeriod="last month" icon={BarChart3} />
          </div>
        </div>

        {/* Insight — hero position, full width */}
        <InsightCard
          title="Executive Summary"
          narratives={[
            "Portfolio-wide collection rate reached 94.2% — the highest in 6 months, driven by the Greenfields Complex leak repair and improved Sandton payment compliance. 7 active alerts remain, including 1 critical offline meter at Sandton Office Park (MEL-0042, offline 34 days). Two STS-1 meters at Rosebank Heights require TID rollover before Q3 2026. Electricity consumption dropped 6% month-on-month portfolio-wide, but Centurion Mall consumption rose 14% — correlating with extended trading hours. Recommend reviewing tariff band allocation for Centurion.",
            "IFRS S2 Scope 2 readiness: 22 of 24 sites have complete electricity consumption data mapped to grid emission factors. The remaining 2 sites (Rosebank Heights and Midrand Hub) require connector configuration updates. Estimated time to full compliance: 2 weeks. Carbon intensity across the portfolio averages 1.04 tCO₂e/MWh, in line with Eskom's published grid emission factor.",
          ]}
          suggestedActions={[
            { label: "Download Full Report" },
            { label: "Schedule Review Meeting" },
            { label: "View IFRS S2 Status" },
          ]}
          className="text-lg"
        />

        {/* Key metrics summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-surface-raised border border-surface-border rounded-lg p-8">
            <p className="text-micro text-text-token-disabled mb-2">TOTAL CONSUMPTION</p>
            <p className="text-[2.5rem] font-semibold tabular-nums text-text-token-primary">15,480</p>
            <p className="text-body text-text-token-secondary">kWh this month</p>
            <p className="text-small text-status-success mt-2">↓ 6% vs last month</p>
          </div>
          <div className="bg-surface-raised border border-surface-border rounded-lg p-8">
            <p className="text-micro text-text-token-disabled mb-2">OUTSTANDING BALANCE</p>
            <p className="text-[2.5rem] font-semibold tabular-nums text-text-token-primary">R 35,400</p>
            <p className="text-body text-text-token-secondary">across 3 sites</p>
            <p className="text-small text-status-warning mt-2">↑ R 4,200 vs last month</p>
          </div>
          <div className="bg-surface-raised border border-surface-border rounded-lg p-8">
            <p className="text-micro text-text-token-disabled mb-2">METER UPTIME</p>
            <p className="text-[2.5rem] font-semibold tabular-nums text-text-token-primary">99.2%</p>
            <p className="text-body text-text-token-secondary">218 of 220 meters online</p>
            <p className="text-small text-status-critical mt-2">2 meters offline &gt;24h</p>
          </div>
        </div>
      </div>

      <AnnotationMarker
        annotations={[
          {
            title: "IFRS S2 Scope 2 Reporting",
            complexity: "critical",
            description: "IFRS S2 Scope 2 export requires electricity consumption to be mapped to grid emission factors. This is a downstream dependency of the Reporting Semantic Layer. Full compliance requires all sites to have validated connector mappings.",
          },
        ]}
      />
    </div>
  );
};

export default PresentationMode;
