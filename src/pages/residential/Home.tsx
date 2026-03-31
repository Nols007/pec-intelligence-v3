import AlertItem from "@/components/AlertItem";
import InsightCard from "@/components/InsightCard";
import KPICard from "@/components/KPICard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Droplets,
  Flame,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useSelectedUnit, type ResidentialSelectedUnit } from "@/lib/residential/selectedUnit";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type UtilityIntelligence = ResidentialSelectedUnit["usage"]["utilityIntelligence"][number];
type UtilityType = UtilityIntelligence["utilityType"];
type UtilityCTAStatus = "critical" | "elevated" | "stable" | "neutral";
type UtilityCTAInsights = {
  estimatedSavings?: number;
  leakRisk?: boolean;
  noConnection?: boolean;
};
type UtilityActionType =
  | "topup"
  | "optimise-electricity"
  | "investigate-water"
  | "optimise-gas"
  | "review-electricity"
  | "review-water"
  | "review-gas";
type UtilityCardModal =
  | "electricity-optimisation"
  | "water-investigation"
  | "gas-optimisation"
  | "electricity-review"
  | "water-review"
  | "gas-review";
type GeneratedUtilityCTA = {
  label: string;
  subtext: string;
  actionType: UtilityActionType;
};
type UtilityOutcomeState = {
  status: string;
  detail?: string;
};
type SummaryStep = {
  label: string;
  onClick: () => void;
};
type HeroConfig = {
  severity: "critical" | "warning" | "opportunity" | "info";
  title: string;
  detail: string;
  meta?: string;
  actionLabel: string;
  actionType: UtilityActionType;
};

const BILLING_CYCLE_LABEL = "Billing cycle: 1 Mar - 31 Mar (18 days so far)";
const BILLING_CYCLE_DAYS = 18;

type UtilityKpis = ResidentialSelectedUnit["home"]["utilityKpis"];
type TrendDirection = "up" | "down" | "flat";

const getBalanceDaysRemaining = (subtitle: string) =>
  Number(subtitle.match(/(\d+)/)?.[1] ?? "0");

const formatWholeNumber = (value: number) =>
  Number.isInteger(value) ? value.toString() : value.toFixed(1);

const formatRand = (amount: number) => `R ${Math.round(amount).toLocaleString("en-ZA")}`;
const formatRandRange = (minimum: number, maximum: number) =>
  `${formatRand(minimum)}-${formatRand(maximum)}`;

const extractRandAmount = (value: string) => {
  const match = value.match(/R\s*([\d.]+)/i);
  return match ? Math.round(Number(match[1])) : undefined;
};

const getTrendFromDelta = (delta: number): TrendDirection => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

const getUsageComparison = (current: number, previous: number) => {
  if (previous <= 0) {
    return {
      direction: current > 0 ? "up" : "flat",
      value: current > 0 ? "New" : "0%",
    } as const;
  }

  const delta = ((current - previous) / previous) * 100;

  return {
    direction: getTrendFromDelta(delta),
    value: `${Math.abs(Math.round(delta))}%`,
  } as const;
};

const getUtilityEstimatedCost = (usage: number, ratePerUnit: number) => usage * ratePerUnit;

const getUtilityCTAStatus = (utility: UtilityIntelligence): UtilityCTAStatus => {
  if (utility.riskLevel === "Leak Risk" || utility.riskLevel === "Risk") {
    return "critical";
  }

  if (utility.riskLevel === "Elevated") {
    return "elevated";
  }

  if (utility.riskLevel === "Stable") {
    return "stable";
  }

  return "neutral";
};

const getUtilityCTAInsights = (
  utility: UtilityIntelligence,
  utilityKpis: ResidentialSelectedUnit["home"]["utilityKpis"],
): UtilityCTAInsights => ({
  estimatedSavings:
    utility.utilityType === "electricity" && utility.riskLevel === "Elevated"
      ? extractRandAmount(utility.costImpact)
      : utility.utilityType === "gas" && utility.riskLevel !== "Neutral" && utilityKpis.gas.usageThisMonth > 0
        ? 18
        : undefined,
  leakRisk: utility.utilityType === "water" && utility.riskLevel === "Leak Risk",
  noConnection:
    utility.utilityType === "gas" && utility.riskLevel === "Neutral" && utilityKpis.gas.usageThisMonth === 0,
});

const getUtilityCTA = ({
  utilityType,
  status,
  insights,
}: {
  utilityType: UtilityType;
  status: UtilityCTAStatus;
  insights: UtilityCTAInsights;
}): GeneratedUtilityCTA => {
  if (utilityType === "electricity") {
    if (status === "critical") {
      return {
        label: "Top Up Now",
        subtext: "Helps avoid running out this week",
        actionType: "topup",
      };
    }

    if (status === "elevated") {
      return {
        label: "Reduce Night Spend",
        subtext: insights.estimatedSavings
          ? `Save about R${insights.estimatedSavings} this billing cycle`
          : "Reduce avoidable night-time cost",
        actionType: "optimise-electricity",
      };
    }

    return {
      label: "Review Electricity",
      subtext: "No action needed — system is tracking normally",
      actionType: "review-electricity",
    };
  }

  if (utilityType === "water") {
    if (insights.leakRisk || status === "critical") {
      return {
        label: "Investigate Leak",
        subtext: "Helps avoid unnecessary water cost this cycle",
        actionType: "investigate-water",
      };
    }

    return {
      label: status === "elevated" ? "Review Water Usage" : "Confirm Normal Usage",
      subtext: "Helps avoid unnecessary water cost this cycle",
      actionType: "review-water",
    };
  }

  if (insights.noConnection) {
    return {
      label: "Confirm No Gas Usage",
      subtext: "No action needed — system is tracking normally",
      actionType: "review-gas",
    };
  }

  if (status === "stable") {
    return {
      label: "Optimise Gas Heating",
      subtext: "Save about R18 this billing cycle",
      actionType: "optimise-gas",
    };
  }

  return {
    label: status === "critical" ? "Investigate Gas" : "Reduce Gas Waste",
    subtext: "Helps reduce gas cost slightly this cycle",
    actionType: "optimise-gas",
  };
};

const getUtilityPriority = (
  utility: UtilityIntelligence,
  balanceDaysRemaining: number,
) => {
  if (utility.utilityType === "water") {
    if (utility.riskLevel === "Leak Risk") return 96;
    if (utility.riskLevel === "Risk") return 88;
    if (utility.riskLevel === "Elevated") return 72;
    if (utility.riskLevel === "Stable") return 16;
    return 10;
  }

  if (utility.utilityType === "gas") {
    if (utility.riskLevel === "Risk") return 84;
    if (utility.riskLevel === "Elevated") return 60;
    if (utility.riskLevel === "Stable") return 24;
    return 8;
  }

  if (utility.riskLevel === "Risk") {
    return balanceDaysRemaining <= 7 ? 94 : 88;
  }

  if (utility.riskLevel === "Elevated") {
    if (balanceDaysRemaining <= 7) return 90;
    if (balanceDaysRemaining <= 14) return 58;
    return 42;
  }

  return 18;
};

const getUtilityStatusLabel = (utility: UtilityIntelligence) => {
  if (utility.utilityType === "electricity" && utility.riskLevel === "Risk") {
    return "Critical";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return "Not connected";
  }

  return utility.riskLevel;
};

const getUtilityStatusClass = (utility: UtilityIntelligence) => {
  if (utility.riskLevel === "Leak Risk" || utility.riskLevel === "Risk") {
    return "bg-status-critical/15 text-status-critical border-status-critical/30";
  }

  if (utility.riskLevel === "Elevated") {
    return "bg-status-warning/15 text-status-warning border-status-warning/30";
  }

  if (utility.riskLevel === "Neutral") {
    return "bg-surface-base text-text-token-secondary border-surface-border";
  }

  return "bg-status-success/15 text-status-success border-status-success/30";
};

const getUtilityIcon = (utilityType: UtilityType) => {
  if (utilityType === "electricity") {
    return <Zap className="w-4 h-4 text-status-warning" />;
  }

  return utilityType === "water"
    ? <Droplets className="w-4 h-4 text-status-info" />
    : <Flame className="w-4 h-4 text-text-token-disabled" />;
};

const getUtilityInsight = (utility: UtilityIntelligence) => {
  if (utility.utilityType === "electricity" && utility.riskLevel === "Elevated") {
    return "One overnight load is quietly pushing electricity spend above plan.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Stable") {
    return "Water usage is within the expected range.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Leak Risk") {
    return "A likely leak pattern is showing up and needs checking.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return "No gas connection is active for this home.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Stable") {
    return "Gas usage is normal with a small saving available.";
  }

  if (utility.utilityType === "electricity" && utility.riskLevel === "Risk") {
    return "The overnight load is now affecting supply cover.";
  }

  return utility.interpretation;
};

const getUtilityKpiStatusSubtitle = (utility: UtilityIntelligence | undefined) => {
  if (!utility) {
    return "No unusual issue is showing up.";
  }

  if (utility.utilityType === "electricity" && utility.riskLevel === "Risk") {
    return "After-hours demand is now affecting supply cover.";
  }

  if (utility.utilityType === "electricity" && utility.riskLevel === "Elevated") {
    return "One overnight load is pushing spend above plan.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Leak Risk") {
    return "Overnight flow suggests a possible leak.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Stable") {
    return "Usage is within normal range.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return "No gas connection is active for this home.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Stable") {
    return "Usage is normal with a small saving available.";
  }

  return utility.interpretation;
};

const getUtilityImpact = (
  utility: UtilityIntelligence,
  selectedUnit: ResidentialSelectedUnit,
) => {
  const electricitySpend = extractRandAmount(selectedUnit.home.monthToDateSpend);
  const waterSpend = getUtilityEstimatedCost(
    selectedUnit.home.utilityKpis.water.usageThisMonth,
    selectedUnit.home.utilityKpis.water.ratePerUnit,
  );
  const gasSpend = getUtilityEstimatedCost(
    selectedUnit.home.utilityKpis.gas.usageThisMonth,
    selectedUnit.home.utilityKpis.gas.ratePerUnit,
  );

  if (utility.utilityType === "electricity") {
    const electricityVariance = extractRandAmount(utility.costImpact);

    if (utility.riskLevel === "Risk") {
      return electricitySpend
        ? `${formatRand(electricitySpend)} spent so far; about ${formatRand(electricityVariance ?? 0)} above the previous billing cycle.`
        : utility.costImpact;
    }

    if (utility.riskLevel === "Elevated") {
      return electricitySpend
        ? `${formatRand(electricitySpend)} spent so far; may add about ${formatRand(electricityVariance ?? 0)} if unchanged.`
        : utility.costImpact;
    }

    return electricitySpend
      ? `${formatRand(electricitySpend)} spent so far; no unusual overspend risk detected.`
      : utility.costImpact;
  }

  if (utility.utilityType === "water") {
    if (utility.riskLevel === "Leak Risk") {
      const leakLow = Math.round(waterSpend * 0.15);
      const leakHigh = Math.round(waterSpend * 0.2);
      return `${formatRand(waterSpend)} spent so far; leak risk could add about ${formatRandRange(leakLow, leakHigh)} this billing cycle.`;
    }

    if (utility.riskLevel === "Stable") {
      return `${formatRand(waterSpend)} spent so far; no unusual leak risk detected.`;
    }

    return `${formatRand(waterSpend)} spent so far; current pattern needs checking before costs rise further.`;
  }

  if (utility.riskLevel === "Neutral") {
    return `0 m³ used; ${formatRand(0)} gas cost so far this billing cycle.`;
  }

  if (utility.riskLevel === "Stable") {
    return `${formatRand(gasSpend)} spent so far; about ${formatRand(18)} of savings remains available.`;
  }

  return `${formatRand(gasSpend)} spent so far; current pattern needs review before costs rise further.`;
};

const getUtilityImplicationLine = (
  utility: UtilityIntelligence,
  selectedUnit: ResidentialSelectedUnit,
) => {
  const balanceDaysRemaining = getBalanceDaysRemaining(selectedUnit.home.balanceSubtitle);

  if (utility.utilityType === "electricity" && utility.riskLevel === "Risk") {
    return "This is now affecting prepaid cover and needs action before anything else.";
  }

  if (utility.utilityType === "electricity" && utility.riskLevel === "Elevated") {
    return balanceDaysRemaining <= 7
      ? "This is draining prepaid balance faster than planned."
      : "This is a controllable optimisation opportunity, not a supply risk.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Leak Risk") {
    return "This suggests a likely leak and should be checked before other follow-up actions.";
  }

  if (utility.utilityType === "water" && utility.riskLevel === "Stable") {
    return "No action is needed right now.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return "No gas connection is active, so no gas cost or operational risk applies.";
  }

  if (utility.utilityType === "gas" && utility.riskLevel === "Stable") {
    return "A small gas saving is still available.";
  }

  return `${getUtilityInsight(utility)} ${getUtilityImpact(utility, selectedUnit)}`;
};

const getUtilityTrendLine = (utility: UtilityIntelligence) => {
  if (
    utility.utilityType === "electricity" &&
    utility.riskLevel === "Risk" &&
    utility.trend === "Persistent overnight base load is staying elevated"
  ) {
    return "Heavy overnight usage is staying high through the night.";
  }

  return utility.trend;
};

const getUtilityContextLine = (
  utility: UtilityIntelligence,
  selectedUnit: ResidentialSelectedUnit,
) => {
  if (utility.utilityType === "electricity") {
    const electricitySpend = extractRandAmount(selectedUnit.home.monthToDateSpend);
    return `${selectedUnit.home.monthToDateKwh} kWh used over the last ${BILLING_CYCLE_DAYS} days (${electricitySpend ? `${formatRand(electricitySpend)} so far in current billing cycle` : "current billing cycle"})`;
  }

  if (utility.utilityType === "water") {
    const waterSpend = getUtilityEstimatedCost(
      selectedUnit.home.utilityKpis.water.usageThisMonth,
      selectedUnit.home.utilityKpis.water.ratePerUnit,
    );
    return `${formatWholeNumber(selectedUnit.home.utilityKpis.water.usageThisMonth)} kL used over the last ${BILLING_CYCLE_DAYS} days (${formatRand(waterSpend)} so far in current billing cycle)`;
  }

  if (selectedUnit.home.utilityKpis.gas.usageThisMonth <= 0) {
    return `0 m³ used over the last ${BILLING_CYCLE_DAYS} days (${formatRand(0)} so far in current billing cycle)`;
  }

  const gasSpend = getUtilityEstimatedCost(
    selectedUnit.home.utilityKpis.gas.usageThisMonth,
    selectedUnit.home.utilityKpis.gas.ratePerUnit,
  );
  return `${formatWholeNumber(selectedUnit.home.utilityKpis.gas.usageThisMonth)} m³ used over the last ${BILLING_CYCLE_DAYS} days (${formatRand(gasSpend)} so far in current billing cycle)`;
};

const getKpiVariant = (utility: UtilityIntelligence | undefined) => {
  if (!utility) return "default" as const;
  if (utility.riskLevel === "Leak Risk" || utility.riskLevel === "Risk") return "critical" as const;
  if (utility.riskLevel === "Elevated") return "warning" as const;
  if (utility.riskLevel === "Stable") return "success" as const;
  return "default" as const;
};

const getStatusTrendMeta = (
  utility: UtilityIntelligence | undefined,
): { direction: TrendDirection; value: string; period: string } => {
  if (!utility) {
    return { direction: "flat", value: "No issue", period: "current profile" };
  }

  if (utility.utilityType === "electricity") {
    if (utility.riskLevel === "Risk") {
      return { direction: "up", value: "Supply under pressure", period: "household norm" };
    }

    if (utility.riskLevel === "Elevated") {
      return { direction: "up", value: "Night load active", period: "household norm" };
    }

    return { direction: "flat", value: "Usage on plan", period: "household norm" };
  }

  if (utility.utilityType === "water") {
    if (utility.riskLevel === "Leak Risk") {
      return { direction: "up", value: "Leak risk active", period: "water profile" };
    }

    if (utility.riskLevel === "Elevated") {
      return { direction: "up", value: "Above normal", period: "water profile" };
    }

    return { direction: "flat", value: "No leak signs", period: "water profile" };
  }

  if (utility.riskLevel === "Neutral") {
    return { direction: "flat", value: "No connection", period: "gas profile" };
  }

  if (utility.riskLevel === "Elevated" || utility.riskLevel === "Risk") {
    return { direction: "up", value: "Needs review", period: "gas profile" };
  }

  return { direction: "flat", value: "Normal demand", period: "gas profile" };
};

const getHeroConfig = ({
  dominantUtility,
  balanceDaysRemaining,
}: {
  dominantUtility?: UtilityIntelligence;
  balanceDaysRemaining: number;
}): HeroConfig => {
  if (!dominantUtility) {
    return {
      severity: "opportunity",
      title: "Everything is under control today",
      detail: "No urgent household action is needed right now.",
      meta: "NO URGENT ACTION",
      actionLabel: "Review Electricity",
      actionType: "review-electricity",
    };
  }

  if (dominantUtility.utilityType === "water") {
    return {
      severity: dominantUtility.riskLevel === "Leak Risk" ? "critical" : "warning",
      title:
        dominantUtility.riskLevel === "Leak Risk"
          ? "Water leak risk needs attention now"
          : "Water usage needs review",
      detail:
        dominantUtility.riskLevel === "Leak Risk"
          ? "Water is still flowing overnight, which points to a likely leak."
          : "Water usage is drifting above plan and may raise this bill.",
      meta:
        dominantUtility.riskLevel === "Leak Risk"
          ? "OVERNIGHT FLOW DETECTED"
          : "CHECK WATER TODAY",
      actionLabel:
        dominantUtility.riskLevel === "Leak Risk" ? "Investigate Leak" : "Review Water Usage",
      actionType: "investigate-water",
    };
  }

  if (dominantUtility.utilityType === "gas") {
    return {
      severity: dominantUtility.riskLevel === "Risk" ? "warning" : "info",
      title:
        dominantUtility.riskLevel === "Risk"
          ? "Gas usage needs review"
          : "Gas heating is your next savings opportunity",
      detail:
        dominantUtility.riskLevel === "Risk"
          ? "Current gas demand needs checking before it adds further cost."
          : "Usage is normal, but a light efficiency plan can still lower spend.",
      meta:
        dominantUtility.riskLevel === "Risk"
          ? "CHECK CURRENT PATTERN"
          : "LOWER-PRIORITY OPTIMISATION",
      actionLabel: "Optimise Gas Heating",
      actionType: "optimise-gas",
    };
  }

  if (balanceDaysRemaining <= 7 || dominantUtility.riskLevel === "Risk") {
    return {
      severity: "critical",
      title: `Prepaid balance may run low in about ${balanceDaysRemaining} days`,
      detail: "Overnight usage is draining prepaid balance faster than planned.",
      meta: "Avoid interruption risk this week",
      actionLabel: "Top Up Now",
      actionType: "topup",
    };
  }

  return {
    severity: "warning",
    title: "Reduce night electricity spend",
    detail: "A mild overnight uplift is now your clearest saving opportunity.",
    meta: "OVERNIGHT LOAD ACTIVE",
    actionLabel: "Reduce Night Spend",
    actionType: "optimise-electricity",
  };
};

const ResidentialHome = () => {
  const navigate = useNavigate();
  const selectedUnit = useSelectedUnit();
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [utilityActionModal, setUtilityActionModal] = useState<UtilityCardModal | null>(null);
  const [selectedAmount, setSelectedAmount] = useState("R200");
  const [utilityOutcomeStates, setUtilityOutcomeStates] = useState<
    Partial<Record<UtilityType, UtilityOutcomeState>>
  >({});

  const topUpLabel = "Top Up Electricity";
  const issueLabel = "Report Issue";
  const inspectionLabel = "Schedule Inspection";
  const topUpOptions = [
    { amount: "R100", note: "Quick cover" },
    { amount: "R200", note: "Recommended" },
    { amount: "R500", note: "Best buffer" },
  ];

  const utilityCards = selectedUnit.usage.utilityIntelligence;
  const utilityKpis = selectedUnit.home.utilityKpis;
  const balanceDaysRemaining = getBalanceDaysRemaining(selectedUnit.home.balanceSubtitle);
  const electricityUtility = utilityCards.find((utility) => utility.utilityType === "electricity");
  const waterUtility = utilityCards.find((utility) => utility.utilityType === "water");
  const gasUtility = utilityCards.find((utility) => utility.utilityType === "gas");
  const dominantUtility = [...utilityCards].sort(
    (a, b) => getUtilityPriority(b, balanceDaysRemaining) - getUtilityPriority(a, balanceDaysRemaining),
  )[0];
  const sortedUtilities = [...utilityCards].sort((a, b) => {
    const order: Record<UtilityType, number> = {
      electricity: 0,
      water: 1,
      gas: 2,
    };

    return order[a.utilityType] - order[b.utilityType];
  });

  const utilityCardCtas: Record<UtilityType, GeneratedUtilityCTA> = {
    electricity: getUtilityCTA({
      utilityType: "electricity",
      status: getUtilityCTAStatus(electricityUtility ?? utilityCards[0]),
      insights: electricityUtility
        ? getUtilityCTAInsights(electricityUtility, selectedUnit.home.utilityKpis)
        : {},
    }),
    water: getUtilityCTA({
      utilityType: "water",
      status: getUtilityCTAStatus(waterUtility ?? utilityCards[0]),
      insights: getUtilityCTAInsights(
        waterUtility ?? utilityCards[0],
        utilityKpis,
      ),
    }),
    gas: getUtilityCTA({
      utilityType: "gas",
      status: getUtilityCTAStatus(gasUtility ?? utilityCards[0]),
      insights: gasUtility
        ? getUtilityCTAInsights(gasUtility, selectedUnit.home.utilityKpis)
        : {},
    }),
  };

  const hero = getHeroConfig({
    dominantUtility,
    balanceDaysRemaining,
  });

  const completeUtilityAction = ({
    utilityType,
    status,
    detail,
    toastMessage,
    closeTopUpModal = false,
  }: {
    utilityType: UtilityType;
    status: string;
    detail?: string;
    toastMessage: string;
    closeTopUpModal?: boolean;
  }) => {
    if (closeTopUpModal) {
      setTopUpModalOpen(false);
    }

    setUtilityActionModal(null);
    setUtilityOutcomeStates((current) => ({
      ...current,
      [utilityType]: {
        status,
        detail,
      },
    }));
    toast.success(toastMessage);
  };

  const handleInspection = () => {
    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext: selectedUnit.unitLabel,
        category: "Inspection Request",
        description: "High overnight usage detected (possible geyser issue). Request inspection.",
      },
    });
  };

  const handleReportIssue = () => {
    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext: selectedUnit.unitLabel,
        category: "Report Issue",
      },
    });
  };

  const handleUtilityAction = (actionType: UtilityActionType) => {
    switch (actionType) {
      case "topup":
        setSelectedAmount("R200");
        setTopUpModalOpen(true);
        return;
      case "optimise-electricity":
        setUtilityActionModal("electricity-optimisation");
        return;
      case "investigate-water":
        setUtilityActionModal("water-investigation");
        return;
      case "optimise-gas":
        setUtilityActionModal("gas-optimisation");
        return;
      case "review-electricity":
        setUtilityActionModal("electricity-review");
        return;
      case "review-water":
        setUtilityActionModal("water-review");
        return;
      case "review-gas":
        setUtilityActionModal("gas-review");
        return;
      default:
        return;
    }
  };

  const handleConfirmTopUp = () => {
    completeUtilityAction({
      utilityType: "electricity",
      status: "Top-up confirmed",
      detail: "Balance support added for current billing cycle",
      toastMessage: "Payment successful. Token sent.",
      closeTopUpModal: true,
    });
  };

  const handleApplyNightOptimisation = () => {
    completeUtilityAction({
      utilityType: "electricity",
      status: "Optimisation active",
      detail: "Monitoring impact this billing cycle",
      toastMessage: "Night optimisation applied — monitoring this billing cycle",
    });
  };

  const handleCreateLeakCheckRequest = () => {
    completeUtilityAction({
      utilityType: "water",
      status: "Leak check requested",
      detail: "Request prepared for this home",
      toastMessage: "Leak investigation request prepared",
    });
  };

  const handleApplyGasPlan = () => {
    completeUtilityAction({
      utilityType: "gas",
      status: "Efficiency plan active",
      detail: "Monitoring gas efficiency this billing cycle",
      toastMessage: "Efficient gas plan applied — monitoring usage this billing cycle",
    });
  };

  const handleConfirmElectricityReview = () => {
    completeUtilityAction({
      utilityType: "electricity",
      status: "Electricity reviewed",
      detail: "No unusual electricity risk is showing up right now",
      toastMessage: "Electricity status reviewed — continuing to monitor",
    });
  };

  const handleConfirmWaterReview = () => {
    completeUtilityAction({
      utilityType: "water",
      status: "Normal usage confirmed",
      detail: "Monitoring water usage this billing cycle",
      toastMessage: "Water usage confirmed — monitoring this billing cycle",
    });
  };

  const handleConfirmGasReview = () => {
    completeUtilityAction({
      utilityType: "gas",
      status: "No gas connection confirmed",
      detail: "No gas monitoring needed for this home",
      toastMessage: "Gas status confirmed — no active connection to monitor",
    });
  };

  const electricitySavings = electricityUtility
        ? getUtilityCTAInsights(electricityUtility, selectedUnit.home.utilityKpis).estimatedSavings
        : undefined;
  const gasSavings = gasUtility
    ? getUtilityCTAInsights(gasUtility, utilityKpis).estimatedSavings ?? 18
    : 18;
  const waterEstimatedCost = getUtilityEstimatedCost(utilityKpis.water.usageThisMonth, utilityKpis.water.ratePerUnit);
  const gasEstimatedCost = getUtilityEstimatedCost(utilityKpis.gas.usageThisMonth, utilityKpis.gas.ratePerUnit);
  const waterUsageComparison = getUsageComparison(
    utilityKpis.water.usageThisMonth,
    utilityKpis.water.previousMonthUsage,
  );
  const gasUsageComparison = getUsageComparison(
    utilityKpis.gas.usageThisMonth,
    utilityKpis.gas.previousMonthUsage,
  );
  const electricityUsageComparison = {
    direction: getTrendFromDelta(Number(selectedUnit.home.usageTrendValue.replace(/[^\d.-]/g, ""))),
    value: selectedUnit.home.usageTrendValue,
  } as const;

  const summaryPrimaryAction =
    dominantUtility?.utilityType === "water"
      ? {
          label: "Investigate Leak",
          onClick: () => handleUtilityAction("investigate-water"),
        }
      : dominantUtility?.utilityType === "electricity" && (balanceDaysRemaining <= 7 || dominantUtility.riskLevel === "Risk")
        ? {
            label: "Top Up Now",
            onClick: () => handleUtilityAction("topup"),
          }
        : dominantUtility?.utilityType === "gas"
          ? {
              label: "Optimise Gas Heating",
              onClick: () => handleUtilityAction("optimise-gas"),
            }
          : {
              label: "Reduce Night Spend",
              onClick: () => handleUtilityAction("optimise-electricity"),
            };

  const summarySecondaryAction =
    dominantUtility?.utilityType === "water"
      ? {
          label:
            balanceDaysRemaining <= 7
              ? "Top Up Now"
              : "Reduce Night Spend",
          onClick: () =>
            handleUtilityAction(balanceDaysRemaining <= 7 ? "topup" : "optimise-electricity"),
        }
      : dominantUtility?.utilityType === "electricity" && (balanceDaysRemaining <= 7 || dominantUtility.riskLevel === "Risk")
        ? {
            label: "Reduce Night Spend",
            onClick: () => handleUtilityAction("optimise-electricity"),
          }
        : dominantUtility?.utilityType === "electricity"
          ? {
              label: inspectionLabel,
              onClick: handleInspection,
            }
          : dominantUtility?.utilityType === "gas" && electricityUtility
            ? {
                label: "Reduce Night Spend",
                onClick: () => handleUtilityAction("optimise-electricity"),
              }
            : null;

  let householdPriority = "No urgent household risk is active right now.";
  let whatsDrivingIt = "Electricity, water, and gas are all tracking close to plan.";
  let whatToDoFirst = "Keep the current settings in place.";
  let whatHappensIfYouAct = "The app keeps monitoring without adding unnecessary tasks.";
  let nextBestMove = "Review electricity if you want a deeper check.";
  if (dominantUtility?.utilityType === "water") {
    householdPriority = "Water leak risk is the top household priority today.";
    whatsDrivingIt = "Water is still flowing overnight when the home should be quiet.";
    whatToDoFirst = "Investigate the leak before making other household changes.";
    whatHappensIfYouAct = "This should avoid a 15-20% rise in water usage this billing cycle.";
    nextBestMove =
      balanceDaysRemaining <= 7
        ? "Then top up electricity to keep overall usage stable."
        : "Then top up electricity to keep overall usage stable.";
  } else if (dominantUtility?.utilityType === "electricity" && (balanceDaysRemaining <= 7 || dominantUtility.riskLevel === "Risk")) {
    householdPriority = "Electricity supply cover is the top household priority today.";
    whatsDrivingIt = "One overnight load is pulling prepaid balance down faster than planned.";
    whatToDoFirst = "Top up electricity now.";
    whatHappensIfYouAct = "This helps prevent running out and keeps your home running normally this week.";
    nextBestMove = "Then reduce night usage to prevent this from building again.";
  } else if (dominantUtility?.utilityType === "electricity") {
    householdPriority = "Electricity spend is the main improvement opportunity this week.";
    whatsDrivingIt = "The uplift is limited to overnight usage and is still easy to correct.";
    whatToDoFirst = "Reduce night usage now.";
    whatHappensIfYouAct = electricitySavings
      ? `This can save about R${electricitySavings} in the current billing cycle.`
      : "This should bring electricity spend back toward plan.";
    nextBestMove = "Then reduce night usage to prevent this from building again.";
  } else if (dominantUtility?.utilityType === "gas") {
    householdPriority = "Gas efficiency is the next best household improvement.";
    whatsDrivingIt = "Gas demand is concentrated in predictable peak windows.";
    whatToDoFirst = "Apply the gas efficiency plan now.";
    whatHappensIfYouAct = `This can save about R${gasSavings} in the current billing cycle.`;
    nextBestMove = "Then optimise gas usage to save a bit more this cycle.";
  }

  const summarySections = [
    {
      title: "Household Priority",
      detail: householdPriority,
      icon: (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#8B7BFF]/25 bg-[#6E5CFF]/18 text-[#B9AFFF] shadow-[0_0_0_1px_rgba(139,123,255,0.04)]">
          <AlertTriangle className="h-3 w-3" />
        </span>
      ),
    },
    {
      title: "What's Driving It",
      detail: whatsDrivingIt,
      icon: (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#5D8CFF]/25 bg-[#3F6FFF]/18 text-[#9DB8FF] shadow-[0_0_0_1px_rgba(93,140,255,0.04)]">
          <Activity className="h-3 w-3" />
        </span>
      ),
    },
    {
      title: "What To Do First",
      detail: whatToDoFirst,
      icon: (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#7A86FF]/25 bg-[#586BFF]/18 text-[#B3BCFF] shadow-[0_0_0_1px_rgba(122,134,255,0.04)]">
          <CheckCircle2 className="h-3 w-3" />
        </span>
      ),
    },
    {
      title: "What Happens If You Act",
      detail: whatHappensIfYouAct,
      icon: (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#6C7DFF]/25 bg-[#4D61FF]/18 text-[#AAB6FF] shadow-[0_0_0_1px_rgba(108,125,255,0.04)]">
          <TrendingUp className="h-3 w-3" />
        </span>
      ),
    },
    {
      title: "Next Best Move",
      detail: nextBestMove,
      icon: (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#4C8CFF]/25 bg-[#2F73FF]/18 text-[#8EBBFF] shadow-[0_0_0_1px_rgba(76,140,255,0.04)]">
          <ArrowRight className="h-3 w-3" />
        </span>
      ),
    },
  ];

  const summaryActions = [summaryPrimaryAction, summarySecondaryAction].filter(
    (action, index, actions): action is SummaryStep =>
      Boolean(action) && actions.findIndex((candidate) => candidate?.label === action?.label) === index,
  );

  const utilityActionModalConfig = utilityActionModal
    ? utilityActionModal === "electricity-optimisation"
      ? {
          title: "Night Usage Optimisation",
          subtitle: "Recommended adjustment for this home",
          sections: [
            {
              label: "CURRENT ISSUE",
              value: "Your overnight base load is consistently elevated.",
            },
            {
              label: "EXPECTED BENEFIT",
              value: electricitySavings
                ? `Save about R${electricitySavings} in the current billing cycle`
                : "Reduce monthly electricity spend this billing cycle",
            },
            {
              label: "RECOMMENDED ACTION",
              value: "Shift geyser or heating load away from the 22:00-05:00 window.",
            },
          ],
          primaryLabel: "Apply Night Optimisation",
          onPrimaryClick: handleApplyNightOptimisation,
        }
      : utilityActionModal === "water-investigation"
        ? {
            title: "Leak Investigation Request",
            subtitle: "Possible leak pattern detected",
            sections: [
              {
                label: "CURRENT ISSUE",
                value: "Continuous low-level overnight water flow is showing up when the home should be quiet.",
              },
              {
                label: "EXPECTED OUTCOME",
                value: "Avoid a 15-20% increase in water usage if the leak source is found quickly.",
              },
              {
                label: "RECOMMENDED ACTION",
                value: "Create a leak check request for this home now.",
              },
            ],
            primaryLabel: "Create Leak Check Request",
            onPrimaryClick: handleCreateLeakCheckRequest,
          }
        : utilityActionModal === "gas-optimisation"
          ? {
              title: "Gas Efficiency Plan",
              subtitle: "Efficiency improvement for current gas usage",
              sections: [
                {
                  label: "CURRENT PATTERN",
                  value: "Gas usage is normal but concentrated in predictable peak windows.",
                },
                {
                  label: "OPPORTUNITY",
                  value: "Tighten heating efficiency without affecting comfort.",
                },
                {
                  label: "POTENTIAL BENEFIT",
                  value: `Save about R${gasSavings} in the current billing cycle`,
                },
              ],
              primaryLabel: "Apply Efficient Gas Plan",
              onPrimaryClick: handleApplyGasPlan,
            }
          : utilityActionModal === "water-review"
            ? {
                title: "Water Usage Check",
                subtitle: "Stable usage confirmed for this home",
                sections: [
                  {
                    label: "STATUS",
                    value: "Water usage is within the normal range for this billing cycle.",
                  },
                  {
                    label: "IMPACT",
                    value: "No unusual cost pressure or leak risk is showing up right now.",
                  },
                  {
                    label: "NEXT STEP",
                    value: "Keep monitoring so the pattern stays normal.",
                  },
                ],
                primaryLabel: "Keep Monitoring Water",
                onPrimaryClick: handleConfirmWaterReview,
              }
            : utilityActionModal === "gas-review"
              ? {
                  title: "Gas Connection Status",
                  subtitle: "Current gas status for this home",
                  sections: [
                    {
                      label: "STATUS",
                      value: "This home does not have an active gas connection.",
                    },
                    {
                      label: "IMPACT",
                      value: "No gas-related cost or efficiency risk applies to this billing cycle.",
                    },
                    {
                      label: "NEXT STEP",
                      value: "No gas action is needed unless a connection is added later.",
                    },
                  ],
                  primaryLabel: "Acknowledge Gas Status",
                  onPrimaryClick: handleConfirmGasReview,
                }
              : {
                  title: "Electricity Status Review",
                  subtitle: "Electricity is currently under control",
                  sections: [
                    {
                      label: "STATUS",
                      value: "Electricity usage is tracking close to the expected pattern for this home.",
                    },
                    {
                      label: "IMPACT",
                      value: "No urgent overspend or supply risk is showing up right now.",
                    },
                    {
                      label: "NEXT STEP",
                      value: "Keep monitoring and act if night usage starts climbing again.",
                    },
                  ],
                  primaryLabel: "Keep Monitoring Electricity",
                  onPrimaryClick: handleConfirmElectricityReview,
                }
    : null;

  return (
    <div className="space-y-5">
      {/* HERO ALERT */}
      <div className="space-y-2">
        <div>
          <h1 className="text-heading">Welcome back, {selectedUnit.residentName}</h1>
          <p className="text-small text-text-token-secondary mt-0.5">{selectedUnit.unitLabel}</p>
          <p className="text-micro text-text-token-disabled mt-1">{BILLING_CYCLE_LABEL}</p>
        </div>
        <AlertItem
          severity={hero.severity}
          title={hero.title}
          detail={hero.detail}
          meta={hero.meta}
          primaryAction={{
            label: hero.actionLabel,
            onClick: () => handleUtilityAction(hero.actionType),
          }}
        />
      </div>

      {/* UTILITY KPI CARDS */}
      <div className="space-y-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-status-warning" />
            <p className="text-micro text-text-token-disabled">ELECTRICITY</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <KPICard
              className="col-span-2"
              label="Current Balance"
              value={selectedUnit.home.currentBalance}
              subtitle={`About ${balanceDaysRemaining} days at current usage`}
              trendDirection={
                balanceDaysRemaining <= 7 ? "down" : balanceDaysRemaining <= 14 ? "flat" : "up"
              }
              trendValue={selectedUnit.home.balanceTrendValue}
              trendPeriod="recommended buffer"
              icon={Zap}
              variant={getKpiVariant(electricityUtility)}
            />
            <KPICard
              label="Current billing cycle"
              value={selectedUnit.home.monthToDateKwh}
              unit="kWh"
              subtitle={`${selectedUnit.home.monthToDateSpend.replace(" spend for current billing cycle", "")} so far`}
              trendDirection={electricityUsageComparison.direction}
              trendValue={electricityUsageComparison.value}
              trendPeriod="previous billing cycle"
              icon={TrendingUp}
              variant={getKpiVariant(electricityUtility)}
            />
            <KPICard
              label="Usage Status"
              value={getUtilityStatusLabel(electricityUtility ?? utilityCards[0])}
              subtitle={getUtilityKpiStatusSubtitle(electricityUtility ?? utilityCards[0])}
              trendDirection={getStatusTrendMeta(electricityUtility).direction}
              trendValue={getStatusTrendMeta(electricityUtility).value}
              trendPeriod={getStatusTrendMeta(electricityUtility).period}
              icon={AlertTriangle}
              variant={getKpiVariant(electricityUtility)}
            />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <Droplets className="h-4 w-4 text-status-info" />
            <p className="text-micro text-text-token-disabled">WATER</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <KPICard
              className="col-span-2"
              label="Current Cost Exposure"
              value={formatRand(waterEstimatedCost)}
              subtitle={`Based on ${formatWholeNumber(utilityKpis.water.usageThisMonth)} kL used so far`}
              trendDirection={waterUsageComparison.direction}
              trendValue={waterUsageComparison.value}
              trendPeriod="previous billing cycle"
              icon={Droplets}
              variant={getKpiVariant(waterUtility)}
            />
            <KPICard
              label="Current billing cycle"
              value={formatWholeNumber(utilityKpis.water.usageThisMonth)}
              unit="kL"
              subtitle={`${formatRand(waterEstimatedCost)} estimated so far`}
              trendDirection={waterUsageComparison.direction}
              trendValue={waterUsageComparison.value}
              trendPeriod="previous billing cycle"
              icon={TrendingUp}
              variant={getKpiVariant(waterUtility)}
            />
            <KPICard
              label="Usage Status"
              value={getUtilityStatusLabel(waterUtility ?? utilityCards[0])}
              subtitle={getUtilityKpiStatusSubtitle(waterUtility ?? utilityCards[0])}
              trendDirection={getStatusTrendMeta(waterUtility).direction}
              trendValue={getStatusTrendMeta(waterUtility).value}
              trendPeriod={getStatusTrendMeta(waterUtility).period}
              icon={AlertTriangle}
              variant={getKpiVariant(waterUtility)}
            />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <Flame className="h-4 w-4 text-text-token-secondary" />
            <p className="text-micro text-text-token-disabled">GAS</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <KPICard
              className="col-span-2"
              label="Current Cost Exposure"
              value={
                utilityKpis.gas.usageThisMonth > 0
                  ? formatRand(gasEstimatedCost)
                  : "No active connection"
              }
              subtitle={
                utilityKpis.gas.usageThisMonth > 0
                  ? `Based on ${formatWholeNumber(utilityKpis.gas.usageThisMonth)} m³ used so far`
                  : "No gas cost applies to this home"
              }
              trendDirection={gasUsageComparison.direction}
              trendValue={utilityKpis.gas.usageThisMonth > 0 ? gasUsageComparison.value : "No usage"}
              trendPeriod="previous billing cycle"
              icon={Flame}
              variant={getKpiVariant(gasUtility)}
            />
            <KPICard
              label="Current billing cycle"
              value={
                utilityKpis.gas.usageThisMonth > 0
                  ? formatWholeNumber(utilityKpis.gas.usageThisMonth)
                  : "No usage"
              }
              unit={utilityKpis.gas.usageThisMonth > 0 ? "m³" : undefined}
              subtitle={
                utilityKpis.gas.usageThisMonth > 0
                  ? `${formatRand(gasEstimatedCost)} estimated so far`
                  : "No gas cost so far"
              }
              trendDirection={gasUsageComparison.direction}
              trendValue={utilityKpis.gas.usageThisMonth > 0 ? gasUsageComparison.value : "No change"}
              trendPeriod="previous billing cycle"
              icon={TrendingUp}
              variant={getKpiVariant(gasUtility)}
            />
            <KPICard
              label="Usage Status"
              value={getUtilityStatusLabel(gasUtility ?? utilityCards[0])}
              subtitle={getUtilityKpiStatusSubtitle(gasUtility ?? utilityCards[0])}
              trendDirection={getStatusTrendMeta(gasUtility).direction}
              trendValue={getStatusTrendMeta(gasUtility).value}
              trendPeriod={getStatusTrendMeta(gasUtility).period}
              icon={AlertTriangle}
              variant={getKpiVariant(gasUtility)}
            />
          </div>
        </div>
      </div>

      {/* UTILITY INTELLIGENCE */}
      <div>
        <p className="text-micro text-text-token-disabled mb-3">UTILITY INTELLIGENCE</p>
        <div className="space-y-3">
          {sortedUtilities.map((utility) => {
            const utilityCTA = utilityCardCtas[utility.utilityType];
            const utilityOutcome = utilityOutcomeStates[utility.utilityType];

            return (
              <Card
                key={utility.utilityType}
                className="border-surface-border bg-surface-raised p-card-pad"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getUtilityIcon(utility.utilityType)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-subhead text-text-token-primary">{utility.label}</p>
                      <Badge className={`${getUtilityStatusClass(utility)} text-[0.6rem] px-1.5 py-0`}>
                        {getUtilityStatusLabel(utility)}
                      </Badge>
                    </div>
                    <p className="mt-3 text-small text-text-token-primary">
                      {getUtilityContextLine(utility, selectedUnit)}
                    </p>
                    <p className="mt-1 text-small text-text-token-secondary">{getUtilityTrendLine(utility)}</p>
                    <p className="mt-1 text-small text-text-token-primary">
                      {getUtilityImplicationLine(utility, selectedUnit)}
                    </p>
                    <div className="mt-3 flex flex-col items-start">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUtilityAction(utilityCTA.actionType)}
                      >
                        {utilityCTA.label}
                      </Button>
                      <div className="mt-2">
                        <p className="text-micro text-text-token-secondary">
                          {utilityOutcome?.status ?? utilityCTA.subtext}
                        </p>
                        {utilityOutcome?.detail && (
                          <p className="text-micro text-text-token-disabled mt-0.5">
                            {utilityOutcome.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* INTELLIGENCE SUMMARY */}
      <InsightCard
        narratives={[summarySections.map((section) => section.detail).join(" ")]}
        sections={summarySections}
        regenerateLabel="Re-analyse Home"
        actionsLabel="RECOMMENDED NEXT STEPS"
        suggestedActions={summaryActions}
      />

      {/* QUICK ACTIONS */}
      <div>
        <p className="text-micro text-text-token-disabled mb-3">QUICK ACTIONS</p>
        <div className="flex gap-3">
          <Button className="flex-1 rounded-full" onClick={() => handleUtilityAction("topup")}>
            <CreditCard className="w-4 h-4 mr-2" />
            {topUpLabel}
          </Button>
          <Button variant="outline" className="flex-1 rounded-full" onClick={handleReportIssue}>
            {issueLabel}
          </Button>
        </div>
      </div>

      <Dialog open={Boolean(utilityActionModal)} onOpenChange={(open) => !open && setUtilityActionModal(null)}>
        {utilityActionModalConfig && (
          <DialogContent className="bg-surface-raised border-surface-border">
            <DialogHeader>
              <DialogTitle className="text-heading text-text-token-primary">
                {utilityActionModalConfig.title}
              </DialogTitle>
              <DialogDescription className="text-small text-text-token-secondary">
                {utilityActionModalConfig.subtitle}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              {utilityActionModalConfig.sections.map((section) => (
                <div
                  key={section.label}
                  className="rounded-xl border border-surface-border bg-surface-base p-4"
                >
                  <p className="text-micro text-text-token-disabled">{section.label}</p>
                  <p className="mt-1 text-small text-text-token-primary">{section.value}</p>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button className="w-full" onClick={utilityActionModalConfig.onPrimaryClick}>
                {utilityActionModalConfig.primaryLabel}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={topUpModalOpen} onOpenChange={setTopUpModalOpen}>
        <DialogContent className="bg-surface-raised border-surface-border">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Top Up Electricity</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Top up electricity for {selectedUnit.unitLabel}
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
