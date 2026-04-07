import { Droplets, Flame, Zap } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import ResidentialInsightTimeline from "@/components/ResidentialInsightTimeline";
import ResidentialNarrativeSummary from "@/components/ResidentialNarrativeSummary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getResidentialCrossPageIntelligence } from "@/lib/residential/intelligence";
import { useSelectedUnit, type ResidentialSelectedUnit } from "@/lib/residential/selectedUnit";

type UtilityIntelligence = ResidentialSelectedUnit["usage"]["utilityIntelligence"][number];
type UtilityType = UtilityIntelligence["utilityType"];
type UtilityStatus = "Elevated" | "Stable" | "Not connected" | "Leak Risk";

const BILLING_CYCLE_LABEL = "1 Mar - 31 Mar (18 days so far)";
const sectionLabelClassName = "text-[0.7rem] uppercase tracking-[0.18em] text-white/45";
const bodyTextClassName = "text-sm text-white/70";

const formatRand = (amount: number) => `R ${Math.round(amount).toLocaleString("en-ZA")}`;

const extractRandAmount = (value: string) => {
  const normalized = value.replace(/,/g, "");
  const match = normalized.match(/R\s*([\d.]+)/i);
  return match ? Number(match[1]) : 0;
};

const formatDelta = (delta: number) => {
  if (delta === 0) return "No change vs previous billing cycle";
  return `${delta > 0 ? "+" : "-"}${formatRand(Math.abs(delta)).replace("R ", "R")} vs previous billing cycle`;
};

const getUtilityAccentClass = (utilityType: UtilityType, emphasized = false) => {
  if (utilityType === "electricity") return emphasized ? "text-amber-300" : "text-amber-400";
  if (utilityType === "water") return emphasized ? "text-sky-300" : "text-sky-400";
  return emphasized ? "text-slate-200" : "text-slate-300";
};

const getUtilityIcon = (utilityType: UtilityType, emphasized = false) => {
  if (utilityType === "electricity") {
    return <Zap className={`h-4 w-4 ${getUtilityAccentClass(utilityType, emphasized)}`} />;
  }

  return utilityType === "water"
    ? <Droplets className={`h-4 w-4 ${getUtilityAccentClass(utilityType, emphasized)}`} />
    : <Flame className={`h-4 w-4 ${getUtilityAccentClass(utilityType, emphasized)}`} />;
};

const getStatusBadgeClass = (status: UtilityStatus) => {
  if (status === "Leak Risk") {
    return "bg-status-critical/15 text-status-critical border-status-critical/30";
  }

  if (status === "Elevated") {
    return "bg-status-warning/15 text-status-warning border-status-warning/30";
  }

  if (status === "Not connected") {
    return "bg-surface-base text-text-token-secondary border-surface-border";
  }

  return "bg-status-success/15 text-status-success border-status-success/30";
};

const getDriverCardClass = (utilityType: UtilityType, isPrimaryDriver: boolean) => {
  if (!isPrimaryDriver) {
    return "border-surface-border bg-surface-raised";
  }

  if (utilityType === "electricity") {
    return "border border-amber-400/20 bg-surface-raised shadow-[0_0_18px_rgba(251,191,36,0.08)]";
  }

  if (utilityType === "water") {
    return "border border-sky-400/20 bg-surface-raised shadow-[0_0_18px_rgba(56,189,248,0.08)]";
  }

  return "border border-slate-400/20 bg-surface-raised shadow-[0_0_18px_rgba(148,163,184,0.08)]";
};

const ResidentialBills = () => {
  const selectedUnit = useSelectedUnit();
  const navigate = useNavigate();
  const sharedIntelligence = getResidentialCrossPageIntelligence(selectedUnit.id);
  const electricityUtility =
    selectedUnit.usage.utilityIntelligence.find((utility) => utility.utilityType === "electricity") ??
    selectedUnit.usage.utilityIntelligence[0];
  const waterUtility =
    selectedUnit.usage.utilityIntelligence.find((utility) => utility.utilityType === "water") ??
    selectedUnit.usage.utilityIntelligence[0];

  const electricitySpendToDate = extractRandAmount(selectedUnit.home.monthToDateSpend);
  const waterCostToDate =
    selectedUnit.home.utilityKpis.water.usageThisMonth * selectedUnit.home.utilityKpis.water.ratePerUnit;
  const gasCostToDate =
    selectedUnit.home.utilityKpis.gas.usageThisMonth * selectedUnit.home.utilityKpis.gas.ratePerUnit;
  const currentSpendToDate = electricitySpendToDate + waterCostToDate + gasCostToDate;
  const projectedTotal = extractRandAmount(selectedUnit.bills.currentAmount);
  const previousBillTotal = extractRandAmount(
    selectedUnit.bills.history[1]?.amount ?? selectedUnit.bills.currentAmount,
  );
  const varianceVsPreviousCycle = projectedTotal - previousBillTotal;
  const isCostElevated =
    electricityUtility.riskLevel === "Elevated" ||
    electricityUtility.riskLevel === "Risk" ||
    waterUtility.riskLevel === "Leak Risk";
  const gasConnected = selectedUnit.home.utilityKpis.gas.usageThisMonth > 0;

  const primaryDriverLabel =
    waterUtility.riskLevel === "Leak Risk"
      ? "Water leak risk"
      : electricityUtility.riskLevel === "Elevated" || electricityUtility.riskLevel === "Risk"
        ? "Electricity"
        : gasConnected
          ? "Gas"
          : "Electricity";
  const electricityBreakdownStatus =
    electricityUtility.riskLevel === "Stable" ? "Stable" : "Elevated";
  const waterBreakdownStatus =
    waterUtility.riskLevel === "Leak Risk" ? "Leak Risk" : "Stable";
  const gasBreakdownStatus = gasConnected ? "Stable" : "Not connected";
  const primaryDriverUtility: UtilityType =
    waterUtility.riskLevel === "Leak Risk"
      ? "water"
      : electricityUtility.riskLevel === "Elevated" || electricityUtility.riskLevel === "Risk"
        ? "electricity"
        : gasConnected
          ? "gas"
          : "electricity";
  const electricityTrendText =
    electricityBreakdownStatus === "Stable"
      ? "Tracking close to previous cycle"
      : `Tracking above previous cycle (+${selectedUnit.home.usageTrendValue.replace("+", "")})`;
  const projectionConfidence =
    selectedUnit.meters.some((meter) => meter.status === "offline") || selectedUnit.meters.some((meter) => meter.stale)
      ? "Projection confidence: Moderate (recent signal gaps affect the estimate)"
      : "Projection confidence: High (based on consistent read intervals)";

  const handleReanalyseBill = () => {
    toast.success("Billing intelligence refreshed");
  };

  const handleViewActionResponse = () => {
    navigate("/residential/support");
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12">
      <div className="w-full space-y-2">
        <p className={sectionLabelClassName}>BILLING INTELLIGENCE</p>
        <h1 className="text-heading">Bills</h1>
      </div>

      <div className="mt-6 w-full">
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <p className="text-base font-medium text-text-token-primary">Billing Summary</p>
                <p className="text-display tabular-nums text-text-token-primary">
                  {formatRand(projectedTotal)}
                </p>
                <p className={bodyTextClassName}>Projected end-of-cycle total</p>
              </div>
              <Badge className={`${getStatusBadgeClass(isCostElevated ? "Elevated" : "Stable")} text-[0.6rem] px-2 py-0.5`}>
                {isCostElevated ? "Elevated" : "Stable"}
              </Badge>
            </div>

            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-white/30">Current spend</p>
                <p className="text-sm font-semibold text-white tabular-nums">
                  {formatRand(currentSpendToDate)}
                </p>
              </div>
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-white/30">Change vs previous cycle</p>
                <p className="text-sm font-semibold text-white text-right">
                  {formatDelta(varianceVsPreviousCycle)}
                </p>
              </div>
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-white/30">Primary driver</p>
                <p className="text-sm font-semibold text-white">{primaryDriverLabel}</p>
              </div>
            </div>

            <div className="border-t border-surface-border pt-3 space-y-1">
              <p className="text-xs text-white/40">Billing period</p>
              <p className={bodyTextClassName}>{BILLING_CYCLE_LABEL}</p>
              <p className="text-xs text-white/45">{projectionConfidence}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>COST BREAKDOWN</p>
        <div className="space-y-3">
          <Card className={`${getDriverCardClass("electricity", primaryDriverUtility === "electricity")} p-card-pad`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getUtilityIcon("electricity", primaryDriverUtility === "electricity")}</div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <p className={`text-base font-medium ${getUtilityAccentClass("electricity", primaryDriverUtility === "electricity")}`}>
                    Electricity
                  </p>
                  <Badge className={`${getStatusBadgeClass(electricityBreakdownStatus)} text-[0.6rem] px-1.5 py-0`}>
                    {electricityBreakdownStatus}
                  </Badge>
                </div>
                <p className="text-xl font-semibold tabular-nums text-text-token-primary">
                  {formatRand(electricitySpendToDate)}
                </p>
                <p className={bodyTextClassName}>{electricityTrendText}</p>
                <p className="text-xs text-white/40">Primary cost driver</p>
              </div>
            </div>
          </Card>

          <Card className={`${getDriverCardClass("water", primaryDriverUtility === "water")} p-card-pad`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getUtilityIcon("water", primaryDriverUtility === "water")}</div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <p className={`text-base font-medium ${getUtilityAccentClass("water", primaryDriverUtility === "water")}`}>Water</p>
                  <Badge className={`${getStatusBadgeClass(waterBreakdownStatus)} text-[0.6rem] px-1.5 py-0`}>
                    {waterBreakdownStatus}
                  </Badge>
                </div>
                <p className="text-xl font-semibold tabular-nums text-text-token-primary">
                  {formatRand(waterCostToDate)}
                </p>
                <p className={bodyTextClassName}>
                  {waterUtility.riskLevel === "Leak Risk"
                    ? "Cost exposure rising due to continuous flow."
                    : "Operating within expected cost range."}
                </p>
                <p className="text-xs text-white/40">
                  {waterUtility.riskLevel === "Leak Risk" ? "Cost exposure rising" : "No unusual cost pressure detected"}
                </p>
              </div>
            </div>
          </Card>

          <Card className={`${getDriverCardClass("gas", primaryDriverUtility === "gas")} p-card-pad`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getUtilityIcon("gas", primaryDriverUtility === "gas")}</div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <p className={`text-base font-medium ${getUtilityAccentClass("gas", primaryDriverUtility === "gas")}`}>Gas</p>
                  <Badge className={`${getStatusBadgeClass(gasBreakdownStatus)} text-[0.6rem] px-1.5 py-0`}>
                    {gasBreakdownStatus}
                  </Badge>
                </div>
                <p className="text-xl font-semibold tabular-nums text-text-token-primary">
                  {gasConnected ? formatRand(gasCostToDate) : "No active cost exposure"}
                </p>
                <p className={bodyTextClassName}>
                  {gasConnected
                    ? "Gas cost contribution is steady for the current billing cycle."
                    : "No billing signal detected for this home."}
                </p>
                <p className="text-xs text-white/40">
                  {gasConnected ? "Stable contribution" : "Excluded from current billing activity"}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-6 w-full">
        <ResidentialNarrativeSummary
          title="Cost Intelligence"
          narrative={sharedIntelligence.narratives.bills}
          actionLabel="Re-analyse Bill"
          onAction={handleReanalyseBill}
          footerLinkLabel="Need help with this? -> View Action Response"
          onFooterLink={handleViewActionResponse}
        />
      </div>

      <div className="mt-6 w-full">
        <ResidentialInsightTimeline
          title="Platform Timeline"
          events={sharedIntelligence.events}
        />
      </div>
    </div>
  );
};

export default ResidentialBills;
