import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import { FileText, TrendingUp, AlertTriangle, BarChart3, Zap, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const ExecutiveView = () => {
  return (
    <div className="space-y-section">
      <div>
        <h1 className="text-heading text-text-token-primary">Executive View</h1>
        <p className="text-body text-text-token-secondary">National portfolio briefing — real-time operational and compliance overview</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-component mb-section">
        <KPICard label="Active Clients" value="8" trendDirection="up" trendValue="1" trendPeriod="this quarter" icon={Users} />
        <KPICard label="Total Meters" value="192,600" trendDirection="up" trendValue="2.3%" trendPeriod="previous billing cycle" icon={Zap} />
        <KPICard label="Avg Collection Rate" value="91.5%" trendDirection="up" trendValue="1.2%" trendPeriod="previous billing cycle" variant="success" icon={TrendingUp} />
        <KPICard label="Open Alerts" value="41" trendDirection="down" trendValue="6" trendPeriod="last week" variant="warning" icon={AlertTriangle} />
      </div>

      {/* Executive Insight */}
      <div className="mb-section">
        <InsightCard
          title="Executive Summary"
          narratives={[
            "National portfolio health is stable with 8 active clients managing 192,600 meters across 182 sites. Average collection rate stands at 91.5%, up 1.2% month-on-month. City of Johannesburg and Cape Town CBD lead performance at 96.2% and 94.1% respectively. Mangaung Metro remains the lowest performer at 85.3% — recommend escalation review. 41 active alerts, including 123 offline meters requiring attention. Tshwane Metro sync delay of 12 minutes warrants connector health investigation.",
            "IFRS S2 Scope 2 readiness: 6 of 8 clients have complete electricity consumption data mapped to grid emission factors. Mangaung Metro and Buffalo City require connector configuration updates. Estimated time to full compliance: 3 weeks. Portfolio-wide carbon intensity averages 1.04 tCO₂e/MWh, aligned with Eskom's published grid emission factor. Recommend prioritising IFRS S2 gap closure for Q3 reporting deadline.",
          ]}
          suggestedActions={[
            { label: "Export IFRS S2 Report" },
            { label: "Schedule Review Meeting" },
            { label: "View Client Breakdown" },
          ]}
        />
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-component mb-section">
        <div className="bg-surface-raised border border-surface-border rounded-lg p-6">
          <p className="text-micro text-text-token-disabled mb-2">NATIONAL CONSUMPTION</p>
          <p className="text-[2rem] font-semibold tabular-nums text-text-token-primary">4.2 GWh</p>
          <p className="text-body text-text-token-secondary">current billing cycle across all clients</p>
          <p className="text-small text-status-success mt-2">↓ 3.1% vs previous billing cycle</p>
        </div>
        <div className="bg-surface-raised border border-surface-border rounded-lg p-6">
          <p className="text-micro text-text-token-disabled mb-2">OUTSTANDING BALANCE</p>
          <p className="text-[2rem] font-semibold tabular-nums text-text-token-primary">R 2.4M</p>
          <p className="text-body text-text-token-secondary">across 3 clients</p>
          <p className="text-small text-status-warning mt-2">↑ R 180K vs previous billing cycle</p>
        </div>
        <div className="bg-surface-raised border border-surface-border rounded-lg p-6">
          <p className="text-micro text-text-token-disabled mb-2">METER UPTIME</p>
          <p className="text-[2rem] font-semibold tabular-nums text-text-token-primary">99.94%</p>
          <p className="text-body text-text-token-secondary">192,477 of 192,600 meters online</p>
          <p className="text-small text-status-critical mt-2">123 meters offline &gt;24h</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button size="sm" onClick={() => toast.info("IFRS S2 PDF export — mock")}>
          <FileText className="w-3.5 h-3.5 mr-1.5" /> Export IFRS S2 Report
        </Button>
      </div>
    </div>
  );
};

export default ExecutiveView;
