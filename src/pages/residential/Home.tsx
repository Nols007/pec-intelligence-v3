import KPICard from "@/components/KPICard";
import AlertItem from "@/components/AlertItem";
import InsightCard from "@/components/InsightCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Zap, CreditCard } from "lucide-react";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const ResidentialHome = () => {
  const navigate = useNavigate();
  const selectedUnit = useSelectedUnit();
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState("R200");
  const topUpNowLabel = "Top Up Now";
  const topUpLabel = "Top Up Electricity";
  const inspectionLabel = "Schedule Inspection";
  const issueLabel = "Report an Issue";
  const topUpOptions = [
    { amount: "R100", note: "Quick cover" },
    { amount: "R200", note: "Recommended" },
    { amount: "R500", note: "Best buffer" },
  ];

  const openTopUpModal = () => {
    setSelectedAmount("R200");
    setTopUpModalOpen(true);
  };

  const navigateToSupport = (state: {
    category: string;
    description?: string;
    issueType?: string;
  }) => {
    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext: `${selectedUnit.unitNumber} - ${selectedUnit.propertyName}`,
        ...state,
      },
    });
  };

  const handleInspection = () => {
    navigateToSupport({
      category: "Inspection Request",
      description: "High overnight usage detected (possible geyser issue). Request inspection.",
    });
  };

  const handleReportIssue = () => {
    navigateToSupport({
      category: "Report Issue",
    });
  };

  const handleConfirmTopUp = () => {
    setTopUpModalOpen(false);
    toast.success("Payment successful. Token sent.");
  };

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
        primaryAction={{ label: topUpNowLabel, onClick: openTopUpModal }}
      />

      {/* Intelligence summary */}
      <InsightCard
        narratives={selectedUnit.home.insights}
        suggestedActions={[{ label: inspectionLabel, onClick: handleInspection }]}
      />

      {/* Quick actions */}
      <div>
        <p className="text-micro text-text-token-disabled mb-3">QUICK ACTIONS</p>
        <div className="flex gap-3">
          <Button className="flex-1 rounded-full" onClick={openTopUpModal}>
            <CreditCard className="w-4 h-4 mr-2" />
            {topUpLabel}
          </Button>
          <Button variant="outline" className="flex-1 rounded-full" onClick={handleReportIssue}>
            {issueLabel}
          </Button>
        </div>
      </div>

      <Dialog open={topUpModalOpen} onOpenChange={setTopUpModalOpen}>
        <DialogContent className="bg-surface-raised border-surface-border">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Top Up Electricity</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Top up electricity for {selectedUnit.unitNumber} - {selectedUnit.propertyName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">CURRENT BALANCE</p>
              <p className="mt-1 text-subhead text-text-token-primary">{selectedUnit.home.currentBalance}</p>
              <p className="mt-1 text-small text-text-token-secondary">{selectedUnit.home.balanceSubtitle}</p>
            </div>

            <div className="space-y-2">
              <p className="text-micro text-text-token-disabled">TOP-UP OPTIONS</p>
              <div className="grid grid-cols-3 gap-2">
                {topUpOptions.map((option) => {
                  const isSelected = selectedAmount === option.amount;
                  const isRecommended = option.amount === "R200";

                  return (
                    <Button
                      key={option.amount}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      className="h-auto flex-col items-start rounded-xl px-3 py-3"
                      onClick={() => setSelectedAmount(option.amount)}
                    >
                      <span>{option.amount}</span>
                      <span className="text-[0.65rem] opacity-80">
                        {isRecommended ? "Recommended" : option.note}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button className="w-full" onClick={handleConfirmTopUp}>
              Confirm Top-Up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResidentialHome;
