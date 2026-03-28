import KPICard from "@/components/KPICard";
import AlertItem from "@/components/AlertItem";
import InsightCard from "@/components/InsightCard";
import { Button } from "@/components/ui/button";
import { Zap, CreditCard } from "lucide-react";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const ResidentialHome = () => {
  return (
    <div className="space-y-5">
      {/* Personalised header */}
      <div>
        <h1 className="text-heading">{getGreeting()}, Thabo ☀️</h1>
        <p className="text-small text-text-token-secondary mt-0.5">Unit 23 · Greenfields</p>
      </div>

      {/* KPI Cards */}
      <KPICard
        label="Current Balance"
        value="R 312.40"
        subtitle="≈ 14 days at current usage rate"
        trendDirection="down"
        trendValue="R 45"
        trendPeriod="last top-up"
        variant="critical"
      />

      <KPICard
        label="This Month So Far"
        value="342"
        unit="kWh"
        subtitle="R 680 spend this cycle"
        trendDirection="up"
        trendValue="12%"
        trendPeriod="last month"
        icon={Zap}
      />

      {/* Critical alert */}
      <AlertItem
        severity="critical"
        title="Prepaid balance low"
        detail="At current usage, your electricity will run out in ~3 days. Top up to avoid disconnection."
        meta="Balance checked 2 hours ago"
        primaryAction={{ label: "Buy Prepaid" }}
      />

      {/* Intelligence summary */}
      <InsightCard
        narratives={[
          "Your electricity consumption spiked 38% this week, correlating with a faulty geyser timer identified on meter MEL-0042. Estimated monthly cost impact: R 420. Scheduling an inspection could save R 5,040 annually.",
          "Your average daily consumption has dropped to 11.4 kWh — below the Greenfields complex average of 14.2 kWh. You're on track for a lower bill this cycle.",
        ]}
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
