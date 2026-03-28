import KPICard from "@/components/KPICard";
import AlertItem from "@/components/AlertItem";
import InsightCard from "@/components/InsightCard";
import { Button } from "@/components/ui/button";
import { Zap, CreditCard } from "lucide-react";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const ResidentialHome = () => {
  const selectedUnit = useSelectedUnit();

  return (
    <div className="space-y-5">
      {/* Personalised header */}
      <div>
        <h1 className="text-heading">{getGreeting()}, {selectedUnit.residentName} ☀️</h1>
        <p className="text-small text-text-token-secondary mt-0.5">{selectedUnit.displayName}</p>
      </div>

      {/* KPI Cards */}
      <KPICard
        label="Current Balance"
        value={selectedUnit.home.currentBalance}
        subtitle={selectedUnit.home.balanceSubtitle}
        trendDirection="down"
        trendValue={selectedUnit.home.balanceTrendValue}
        trendPeriod="last top-up"
        variant="critical"
      />

      <KPICard
        label="This Month So Far"
        value={selectedUnit.home.monthToDateKwh}
        unit="kWh"
        subtitle={selectedUnit.home.monthToDateSpend}
        trendDirection="up"
        trendValue={selectedUnit.home.usageTrendValue}
        trendPeriod="last month"
        icon={Zap}
      />

      {/* Critical alert */}
      <AlertItem
        severity="critical"
        title={selectedUnit.home.alertTitle}
        detail={selectedUnit.home.alertDetail}
        meta={selectedUnit.home.alertMeta}
        primaryAction={{ label: "Buy Prepaid" }}
      />

      {/* Intelligence summary */}
      <InsightCard
        narratives={selectedUnit.home.insights}
        suggestedActions={[{ label: "Schedule Inspection" }]}
      />

      {/* Quick actions */}
      <div>
        <p className="text-micro text-text-token-disabled mb-3">QUICK ACTIONS</p>
        <div className="flex gap-3">
          <Button className="flex-1 rounded-full">
            <CreditCard className="w-4 h-4 mr-2" />
            Buy Prepaid
          </Button>
          <Button variant="outline" className="flex-1 rounded-full">
            Report a Problem
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResidentialHome;
