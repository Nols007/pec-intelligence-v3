import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Flame, TrendingUp, Waves, Zap } from "lucide-react";
import { toast } from "sonner";

import InsightCard from "@/components/InsightCard";
import KPICard from "@/components/KPICard";
import PortfolioActionModal, {
  type PortfolioActionFormValues,
} from "@/components/portfolio/PortfolioActionModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  createPortfolioOperation,
  type PortfolioActionPriority,
  type PortfolioActionTeam,
  type PortfolioActionType,
  usePortfolioOperations,
} from "@/pages/portfolio/operationsData";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  getPortfolioBillingCycleContextLabel,
  getPortfolioBillingCycleDisplayLabel,
  portfolioBillingCycles,
  setPortfolioBillingCycle,
  usePortfolioBillingCycle,
  type PortfolioBillingCycle,
} from "@/pages/portfolio/billingCycleData";
import { siteData } from "@/pages/portfolio/siteData";

const utilityOptions = ["Electricity", "Water", "Gas"] as const;
const viewOptions = ["Trend", "Cycle Comparison", "Source Split"] as const;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] as const;

type UtilityType = (typeof utilityOptions)[number];
type ViewType = (typeof viewOptions)[number];
type UnitType = "kWh" | "kL" | "GJ";
type InsightTone = "critical" | "warning" | "stable" | "improving";

interface TrendPoint {
  period: string;
  total: number;
  baseline?: number;
  t1?: number;
  t2?: number;
  solar?: number;
}

interface ActionDefaults {
  actionType: PortfolioActionType;
  priority: PortfolioActionPriority;
  team: PortfolioActionTeam;
  preferredTiming: string;
  unitOrMeter: string;
  notes: string;
}

interface UtilityInvestigation {
  unit: UnitType;
  currentCycleTotal: number;
  previousCycleTotal: number;
  abnormalIndicator: string;
  abnormalDetail: string;
  anomalyTone: InsightTone;
  recommendedFocus: string;
  focusDetail: string;
  whatChanged: string;
  whatMattersNow: string;
  suggestedNextStep: string;
  chartNarrative: string;
  anomalyBadges: Array<{ label: string; tone: InsightTone }>;
  trendData: TrendPoint[];
  cycleComparison: Array<{ label: string; total: number }>;
  sourceSplit?: Array<{ label: string; t1: number; t2: number; solar: number }>;
  actionDefaults: ActionDefaults;
}

interface ActionModalState {
  title: string;
  description: string;
  initialValues: Partial<PortfolioActionFormValues>;
}

type SiteConsumptionBlueprint = Record<UtilityType, UtilityInvestigation>;

const siteNames = siteData.map((site) => site.name);

const viewToneClassNames: Record<InsightTone, string> = {
  critical: "bg-status-critical/12 text-status-critical border-status-critical/25",
  warning: "bg-status-warning/12 text-status-warning border-status-warning/25",
  stable: "bg-surface-overlay text-text-token-secondary border-surface-border",
  improving: "bg-status-success/12 text-status-success border-status-success/25",
};

const utilityMeta: Record<UtilityType, { icon: typeof Zap; color: string }> = {
  Electricity: { icon: Zap, color: "text-status-warning" },
  Water: { icon: Waves, color: "text-status-info" },
  Gas: { icon: Flame, color: "text-text-token-secondary" },
};

const seriesColors = {
  t1: "#5B8CFF",
  t2: "#F59E0B",
  solar: "#22C55E",
  total: "#E5E7EB",
  baseline: "#94A3B8",
};

const baselineRangeFactors: Record<UtilityType, { min: number; max: number }> = {
  Electricity: { min: 0.97, max: 1.02 },
  Water: { min: 0.96, max: 1.03 },
  Gas: { min: 0.94, max: 1.05 },
};

const buildTrendData = (
  totals: number[],
  sources?: { t1: number[]; t2: number[]; solar: number[] },
  baseline?: number,
) =>
  months.map((period, index) => ({
    period,
    total: totals[index],
    baseline,
    t1: sources?.t1[index],
    t2: sources?.t2[index],
    solar: sources?.solar[index],
  }));

const consumptionBlueprint: Record<string, SiteConsumptionBlueprint> = {
  "Sandton Office Park": {
    Electricity: {
      unit: "kWh",
      currentCycleTotal: 4200,
      previousCycleTotal: 3890,
      abnormalIndicator: "Source shift",
      abnormalDetail: "Generator draw rose as municipal visibility weakened.",
      anomalyTone: "warning",
      recommendedFocus: "Stale municipal read",
      focusDetail: "Investigate Unit 7B before further balancing source mix.",
      whatChanged:
        "Electricity usage moved to 4,200 kWh this cycle, with generator contribution rising against weaker municipal visibility.",
      whatMattersNow:
        "The 34-day stale read limits confidence in the municipal feed and makes the current source mix less reliable.",
      suggestedNextStep:
        "Validate the stale municipal read first, then confirm whether generator draw should remain at the current level.",
      chartNarrative:
        "Municipal T1 has softened while T2 generator support has expanded to maintain site continuity.",
      anomalyBadges: [
        { label: "Rising Risk", tone: "warning" },
        { label: "T2 elevated", tone: "warning" },
        { label: "Data gap", tone: "critical" },
      ],
      trendData: buildTrendData([3300, 3500, 3720, 3890, 4040, 4200], {
        t1: [2490, 2560, 2660, 2710, 2700, 2590],
        t2: [540, 610, 690, 760, 920, 1210],
        solar: [270, 330, 370, 420, 420, 400],
      }),
      cycleComparison: [
        { label: "Previous Cycle", total: 3890 },
        { label: "Current Cycle", total: 4200 },
      ],
      sourceSplit: [
        { label: "Previous Cycle", t1: 2860, t2: 650, solar: 380 },
        { label: "Current Cycle", t1: 2590, t2: 1210, solar: 400 },
      ],
      actionDefaults: {
        actionType: "Schedule Inspection",
        priority: "Critical",
        team: "Field Services",
        preferredTiming: "Immediate response",
        unitOrMeter: "Unit 7B · MEL-0042",
        notes:
          "Consumption investigation requires field confirmation of the stale municipal read before source balancing can be trusted.",
      },
    },
    Water: {
      unit: "kL",
      currentCycleTotal: 490,
      previousCycleTotal: 455,
      abnormalIndicator: "Elevated flow",
      abnormalDetail: "After-hours usage continues above the prior cycle.",
      anomalyTone: "warning",
      recommendedFocus: "Night flow check",
      focusDetail:
        "Confirm whether cleaning or irrigation is extending into non-trading hours.",
      whatChanged:
        "Water moved 7.7% above the previous cycle, with overnight usage remaining elevated.",
      whatMattersNow:
        "Sustained after-hours flow can increase cost exposure if it continues through the current cycle.",
      suggestedNextStep:
        "Review overnight water activity and confirm whether the current uplift is operational or abnormal.",
      chartNarrative:
        "The water curve has lifted steadily through the cycle and remains above the previous-cycle baseline.",
      anomalyBadges: [
        { label: "Overnight flow", tone: "warning" },
        { label: "Above baseline", tone: "warning" },
      ],
      trendData: buildTrendData([420, 430, 450, 460, 475, 490], undefined, 455),
      cycleComparison: [
        { label: "Previous Cycle", total: 455 },
        { label: "Current Cycle", total: 490 },
      ],
      actionDefaults: {
        actionType: "Request Technical Review",
        priority: "High",
        team: "Utility Analyst",
        preferredTiming: "Within 24 hours",
        unitOrMeter: "Water network feed",
        notes:
          "Water investigation flagged sustained after-hours flow above the prior cycle.",
      },
    },
    Gas: {
      unit: "GJ",
      currentCycleTotal: 34,
      previousCycleTotal: 31,
      abnormalIndicator: "Controlled increase",
      abnormalDetail: "Gas usage has lifted with kitchen demand but remains contained.",
      anomalyTone: "stable",
      recommendedFocus: "Keep monitored",
      focusDetail:
        "No escalation needed unless the uplift persists beyond the current cycle.",
      whatChanged:
        "Gas usage is modestly above the previous cycle, rising from 31 GJ to 34 GJ.",
      whatMattersNow:
        "The movement is contained and does not currently require immediate operational intervention.",
      suggestedNextStep:
        "Maintain monitoring and escalate only if gas usage continues to rise next cycle.",
      chartNarrative:
        "Gas remains a small supporting load with no abnormal volatility in the current cycle.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([28, 29, 30, 31, 33, 34], undefined, 31),
      cycleComparison: [
        { label: "Previous Cycle", total: 31 },
        { label: "Current Cycle", total: 34 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Gas feed",
        notes:
          "Gas usage remains controlled and is being monitored through the current cycle.",
      },
    },
  },
  "Centurion Mall": {
    Electricity: {
      unit: "kWh",
      currentCycleTotal: 6400,
      previousCycleTotal: 5980,
      abnormalIndicator: "Elevated load",
      abnormalDetail: "Generator and after-hours demand both moved higher.",
      anomalyTone: "critical",
      recommendedFocus: "After-hours draw",
      focusDetail: "Start with Store 4 and the expanded T2 contribution.",
      whatChanged:
        "Electricity rose to 6,400 kWh this cycle, 7.0% above the previous cycle, with a visible increase in generator draw.",
      whatMattersNow:
        "Centurion already carries the highest financial exposure, so sustained electricity uplift will translate directly into billing pressure.",
      suggestedNextStep:
        "Review after-hours load and confirm whether the current T2 generator contribution reflects operational need or avoidable demand.",
      chartNarrative:
        "The current cycle shows sustained electricity growth with T2 contribution widening faster than solar recovery.",
      anomalyBadges: [
        { label: "Spike", tone: "critical" },
        { label: "T2 elevated", tone: "warning" },
        { label: "High exposure", tone: "critical" },
      ],
      trendData: buildTrendData([5600, 5790, 5980, 6150, 6280, 6400], {
        t1: [4310, 4360, 4400, 4380, 4320, 4260],
        t2: [840, 960, 1110, 1280, 1460, 1590],
        solar: [450, 470, 470, 490, 500, 550],
      }),
      cycleComparison: [
        { label: "Previous Cycle", total: 5980 },
        { label: "Current Cycle", total: 6400 },
      ],
      sourceSplit: [
        { label: "Previous Cycle", t1: 4380, t2: 1110, solar: 490 },
        { label: "Current Cycle", t1: 4260, t2: 1590, solar: 550 },
      ],
      actionDefaults: {
        actionType: "Request Technical Review",
        priority: "High",
        team: "Utility Analyst",
        preferredTiming: "Today",
        unitOrMeter: "Store 4 · MEL-0102",
        notes:
          "Consumption review indicates elevated after-hours electricity draw and increased generator dependence.",
      },
    },
    Water: {
      unit: "kL",
      currentCycleTotal: 760,
      previousCycleTotal: 700,
      abnormalIndicator: "Washdown pressure",
      abnormalDetail: "Water demand lifted through the current cycle.",
      anomalyTone: "warning",
      recommendedFocus: "Trading-hour washdown",
      focusDetail:
        "Check whether cleaning schedules are expanding water demand beyond the usual window.",
      whatChanged:
        "Water usage moved from 700 kL to 760 kL this cycle, with the sharpest uplift showing in late-cycle demand.",
      whatMattersNow:
        "Higher water use compounds billing exposure at the portfolio’s largest financial site.",
      suggestedNextStep:
        "Confirm washdown timing and compare against trading-hour patterns before the next cycle closes.",
      chartNarrative:
        "Water demand has moved steadily higher and now sits materially above the previous-cycle reference point.",
      anomalyBadges: [
        { label: "Elevated", tone: "warning" },
        { label: "High exposure", tone: "critical" },
      ],
      trendData: buildTrendData([620, 650, 690, 710, 735, 760], undefined, 700),
      cycleComparison: [
        { label: "Previous Cycle", total: 700 },
        { label: "Current Cycle", total: 760 },
      ],
      actionDefaults: {
        actionType: "Request Technical Review",
        priority: "High",
        team: "Utility Analyst",
        preferredTiming: "Within 24 hours",
        unitOrMeter: "Store 8 · MWL-0095",
        notes:
          "Water review flagged sustained uplift in current-cycle demand at Centurion Mall.",
      },
    },
    Gas: {
      unit: "GJ",
      currentCycleTotal: 96,
      previousCycleTotal: 88,
      abnormalIndicator: "Contained rise",
      abnormalDetail: "Gas usage rose with food-court demand but remains traceable.",
      anomalyTone: "stable",
      recommendedFocus: "Maintain review",
      focusDetail:
        "Track alongside electricity before escalating further.",
      whatChanged:
        "Gas rose to 96 GJ this cycle from 88 GJ previously, in line with stronger trading activity.",
      whatMattersNow:
        "The gas increase is secondary to the electricity spike and is not yet the primary investigation driver.",
      suggestedNextStep:
        "Keep gas under review while electricity remains the main response priority for the site.",
      chartNarrative:
        "Gas remains directionally higher, but the movement is controlled relative to the electricity uplift.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([78, 82, 85, 90, 93, 96], undefined, 88),
      cycleComparison: [
        { label: "Previous Cycle", total: 88 },
        { label: "Current Cycle", total: 96 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Gas feed",
        notes:
          "Gas demand remains secondary to the current electricity investigation at Centurion Mall.",
      },
    },
  },
  "Rosebank Heights": {
    Electricity: {
      unit: "kWh",
      currentCycleTotal: 1800,
      previousCycleTotal: 1780,
      abnormalIndicator: "Stable signal",
      abnormalDetail: "Usage is holding close to the prior cycle.",
      anomalyTone: "stable",
      recommendedFocus: "Legacy meter review",
      focusDetail:
        "Keep attention on meter reliability rather than volume change.",
      whatChanged:
        "Electricity is broadly flat, moving only marginally above the previous cycle.",
      whatMattersNow:
        "The more material risk remains meter reliability, not the absolute consumption level.",
      suggestedNextStep:
        "Use the trend as confirmation of stability and keep investigation focused on the legacy meter condition.",
      chartNarrative:
        "Electricity remains steady with no material shift in total load or source contribution.",
      anomalyBadges: [
        { label: "Stable", tone: "stable" },
        { label: "Meter risk", tone: "warning" },
      ],
      trendData: buildTrendData([1720, 1750, 1780, 1790, 1795, 1800], {
        t1: [1300, 1310, 1320, 1330, 1330, 1325],
        t2: [260, 270, 280, 280, 285, 290],
        solar: [160, 170, 180, 180, 180, 185],
      }),
      cycleComparison: [
        { label: "Previous Cycle", total: 1780 },
        { label: "Current Cycle", total: 1800 },
      ],
      sourceSplit: [
        { label: "Previous Cycle", t1: 1320, t2: 280, solar: 180 },
        { label: "Current Cycle", t1: 1325, t2: 290, solar: 185 },
      ],
      actionDefaults: {
        actionType: "Request Technical Review",
        priority: "High",
        team: "Utility Analyst",
        preferredTiming: "Within 24 hours",
        unitOrMeter: "Unit 3A · MEL-0101",
        notes:
          "Electricity remains stable, but the legacy meter risk still requires technical review.",
      },
    },
    Water: {
      unit: "kL",
      currentCycleTotal: 280,
      previousCycleTotal: 272,
      abnormalIndicator: "Contained drift",
      abnormalDetail:
        "Water remains slightly above the prior cycle but not materially abnormal.",
      anomalyTone: "stable",
      recommendedFocus: "Monitor only",
      focusDetail:
        "No immediate escalation unless usage lifts again next cycle.",
      whatChanged:
        "Water moved modestly above the previous cycle and remains within a controlled range.",
      whatMattersNow:
        "There is no immediate consumption-driven escalation on the water side.",
      suggestedNextStep:
        "Maintain observation and keep operational focus on the site’s meter risk instead.",
      chartNarrative:
        "Water usage is calm and sits close to the previous-cycle baseline.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([240, 250, 255, 260, 270, 280], undefined, 272),
      cycleComparison: [
        { label: "Previous Cycle", total: 272 },
        { label: "Current Cycle", total: 280 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Water network feed",
        notes:
          "Water usage is being tracked but does not currently require escalation.",
      },
    },
    Gas: {
      unit: "GJ",
      currentCycleTotal: 14,
      previousCycleTotal: 13,
      abnormalIndicator: "Stable signal",
      abnormalDetail: "Gas remains within a narrow operating range.",
      anomalyTone: "stable",
      recommendedFocus: "No action needed",
      focusDetail:
        "Gas is not the current investigation driver for Rosebank.",
      whatChanged:
        "Gas remains steady with only marginal movement against the previous cycle.",
      whatMattersNow:
        "There is no meaningful gas-driven operational response required here.",
      suggestedNextStep: "Continue monitoring without escalation.",
      chartNarrative: "Gas usage is low-volatility and currently stable.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([12, 12, 13, 13, 13, 14], undefined, 13),
      cycleComparison: [
        { label: "Previous Cycle", total: 13 },
        { label: "Current Cycle", total: 14 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Gas feed",
        notes:
          "Gas usage remains stable and does not require operational action.",
      },
    },
  },
  "Greenfields Complex": {
    Electricity: {
      unit: "kWh",
      currentCycleTotal: 2100,
      previousCycleTotal: 2240,
      abnormalIndicator: "Improving",
      abnormalDetail: "Electricity has softened against the prior cycle.",
      anomalyTone: "improving",
      recommendedFocus: "Water follow-up",
      focusDetail:
        "Electricity is not the primary investigation driver at Greenfields.",
      whatChanged:
        "Electricity has eased below the previous cycle, indicating a more controlled load profile.",
      whatMattersNow:
        "The more relevant issue remains the warning-level water signal rather than power demand.",
      suggestedNextStep:
        "Keep electricity in view, but prioritise the water-side follow-up first.",
      chartNarrative:
        "Electricity has flattened and now sits below the previous-cycle benchmark.",
      anomalyBadges: [{ label: "Improving", tone: "improving" }],
      trendData: buildTrendData([2050, 2080, 2110, 2130, 2120, 2100], {
        t1: [1690, 1700, 1710, 1720, 1705, 1680],
        t2: [180, 200, 220, 220, 225, 220],
        solar: [180, 180, 180, 190, 190, 200],
      }),
      cycleComparison: [
        { label: "Previous Cycle", total: 2240 },
        { label: "Current Cycle", total: 2100 },
      ],
      sourceSplit: [
        { label: "Previous Cycle", t1: 1850, t2: 210, solar: 180 },
        { label: "Current Cycle", t1: 1680, t2: 220, solar: 200 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Electricity feed",
        notes:
          "Electricity trend is improving and does not require immediate escalation.",
      },
    },
    Water: {
      unit: "kL",
      currentCycleTotal: 310,
      previousCycleTotal: 338,
      abnormalIndicator: "Improving",
      abnormalDetail: "The warning signal is easing against the previous cycle.",
      anomalyTone: "improving",
      recommendedFocus: "Confirm recovery",
      focusDetail:
        "Validate whether the reduction is sustained before closing the issue.",
      whatChanged:
        "Water is tracking below the previous cycle, suggesting the earlier pressure may be easing.",
      whatMattersNow:
        "The issue load is limited, so this remains a lower-intensity follow-up rather than an urgent escalation.",
      suggestedNextStep:
        "Confirm the current improvement through the next reads before stepping down monitoring.",
      chartNarrative:
        "Water usage has trended lower through the cycle and now sits below the prior-cycle reference.",
      anomalyBadges: [
        { label: "Improving", tone: "improving" },
        { label: "Follow-up", tone: "stable" },
      ],
      trendData: buildTrendData([360, 350, 340, 330, 320, 310], undefined, 338),
      cycleComparison: [
        { label: "Previous Cycle", total: 338 },
        { label: "Current Cycle", total: 310 },
      ],
      actionDefaults: {
        actionType: "Request Technical Review",
        priority: "Normal",
        team: "Utility Analyst",
        preferredTiming: "This week",
        unitOrMeter: "Unit 23 · MWL-0088",
        notes:
          "Water warning follow-up is easing, but technical review should confirm whether the recovery is sustained.",
      },
    },
    Gas: {
      unit: "GJ",
      currentCycleTotal: 11,
      previousCycleTotal: 10,
      abnormalIndicator: "Stable signal",
      abnormalDetail: "Gas remains low-volume and controlled.",
      anomalyTone: "stable",
      recommendedFocus: "No escalation",
      focusDetail:
        "Gas is not a current investigation priority for Greenfields.",
      whatChanged:
        "Gas usage is marginally above the previous cycle but remains operationally immaterial.",
      whatMattersNow: "Gas is not driving current site risk or cost exposure.",
      suggestedNextStep:
        "Continue normal monitoring without operational escalation.",
      chartNarrative: "Gas remains steady with no meaningful volatility.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([9, 9, 10, 10, 11, 11], undefined, 10),
      cycleComparison: [
        { label: "Previous Cycle", total: 10 },
        { label: "Current Cycle", total: 11 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Gas feed",
        notes:
          "Gas remains a low-priority monitoring item for Greenfields Complex.",
      },
    },
  },
  "Parkview Estate": {
    Electricity: {
      unit: "kWh",
      currentCycleTotal: 980,
      previousCycleTotal: 1060,
      abnormalIndicator: "Improving",
      abnormalDetail: "Electricity has eased below the prior cycle.",
      anomalyTone: "improving",
      recommendedFocus: "Maintain stability",
      focusDetail:
        "No new response is required while the improving trend holds.",
      whatChanged:
        "Electricity remains below the previous cycle, supporting the site’s improving operating profile.",
      whatMattersNow:
        "Parkview is not driving current portfolio risk and should remain in monitor mode.",
      suggestedNextStep:
        "Maintain monitoring and avoid unnecessary escalation while the improving trend remains intact.",
      chartNarrative:
        "Electricity continues to trend lower and remains the calmest load profile in the portfolio.",
      anomalyBadges: [
        { label: "Improving", tone: "improving" },
        { label: "Low risk", tone: "stable" },
      ],
      trendData: buildTrendData([1180, 1120, 1080, 1040, 1000, 980], {
        t1: [870, 830, 790, 760, 740, 720],
        t2: [120, 110, 100, 90, 80, 70],
        solar: [190, 180, 190, 190, 180, 190],
      }),
      cycleComparison: [
        { label: "Previous Cycle", total: 1060 },
        { label: "Current Cycle", total: 980 },
      ],
      sourceSplit: [
        { label: "Previous Cycle", t1: 790, t2: 90, solar: 180 },
        { label: "Current Cycle", t1: 720, t2: 70, solar: 190 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Electricity feed",
        notes:
          "Parkview electricity remains on an improving trend and does not need escalation.",
      },
    },
    Water: {
      unit: "kL",
      currentCycleTotal: 140,
      previousCycleTotal: 146,
      abnormalIndicator: "Improving",
      abnormalDetail: "Water usage continues to edge lower.",
      anomalyTone: "improving",
      recommendedFocus: "Keep monitored",
      focusDetail:
        "No operational response needed while the reduction continues.",
      whatChanged:
        "Water remains below the previous cycle and continues to support a low-risk site position.",
      whatMattersNow:
        "There is no current water-driven escalation case for Parkview Estate.",
      suggestedNextStep: "Stay in monitor mode and review again next cycle.",
      chartNarrative:
        "Water usage is gradually improving with no spike or variance concern.",
      anomalyBadges: [{ label: "Improving", tone: "improving" }],
      trendData: buildTrendData([150, 148, 146, 144, 142, 140], undefined, 146),
      cycleComparison: [
        { label: "Previous Cycle", total: 146 },
        { label: "Current Cycle", total: 140 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Unit 1A · MWL-0091",
        notes:
          "Parkview water is improving and only needs monitoring at this stage.",
      },
    },
    Gas: {
      unit: "GJ",
      currentCycleTotal: 18,
      previousCycleTotal: 17,
      abnormalIndicator: "Stable signal",
      abnormalDetail: "Gas remains contained and low-risk.",
      anomalyTone: "stable",
      recommendedFocus: "Monitor only",
      focusDetail:
        "Gas does not require active follow-up at present.",
      whatChanged:
        "Gas remains close to the previous cycle and is not materially abnormal.",
      whatMattersNow:
        "The site remains low risk and gas is not driving any operational concern.",
      suggestedNextStep:
        "Continue monitoring and avoid unnecessary escalation.",
      chartNarrative:
        "Gas remains steady and predictable across the current cycle.",
      anomalyBadges: [{ label: "Stable", tone: "stable" }],
      trendData: buildTrendData([15, 15, 16, 17, 18, 18], undefined, 17),
      cycleComparison: [
        { label: "Previous Cycle", total: 17 },
        { label: "Current Cycle", total: 18 },
      ],
      actionDefaults: {
        actionType: "Monitor Only",
        priority: "Normal",
        team: "Metering",
        preferredTiming: "Next billing cycle",
        unitOrMeter: "Unit 2B · MGA-0003",
        notes:
          "Gas remains stable and does not require operational escalation.",
      },
    },
  },
};

const getPeriodData = (trendData: TrendPoint[], billingCycle: PortfolioBillingCycle) => {
  if (billingCycle === "Current Billing Cycle") {
    return trendData.slice(-3);
  }

  if (billingCycle === "Previous Billing Cycle") {
    return trendData.slice(-4, -1);
  }

  if (billingCycle === "Last 3 Billing Cycles") {
    return trendData;
  }

  return trendData;
};

const getEarlierCycleTotal = (investigation: UtilityInvestigation) =>
  investigation.trendData[investigation.trendData.length - 4]?.total ??
  Math.round(investigation.previousCycleTotal * 0.96);

const buildPreviousCycleSourceSplit = (
  sourceSplit?: UtilityInvestigation["sourceSplit"],
) => {
  if (!sourceSplit?.length) return undefined;

  const previousCycle = sourceSplit[0];

  return [
    {
      label: "Earlier Cycle",
      t1: Math.round(previousCycle.t1 * 0.97),
      t2: Math.round(previousCycle.t2 * 0.84),
      solar: Math.max(0, Math.round(previousCycle.solar * 0.92)),
    },
    {
      ...previousCycle,
      label: "Previous Cycle",
    },
  ];
};

const buildLastThreeCycleSourceSplit = (
  sourceSplit?: UtilityInvestigation["sourceSplit"],
) => {
  if (!sourceSplit?.length) return undefined;

  const previousCycle = sourceSplit[0];
  const currentCycle = sourceSplit[sourceSplit.length - 1];

  return [
    {
      label: "Prior 3 Cycles",
      t1: Math.round(previousCycle.t1 * 2.05),
      t2: Math.round(previousCycle.t2 * 1.7),
      solar: Math.round(previousCycle.solar * 1.85),
    },
    {
      label: "Last 3 Cycles",
      t1: previousCycle.t1 + currentCycle.t1,
      t2: previousCycle.t2 + currentCycle.t2,
      solar: previousCycle.solar + currentCycle.solar,
    },
  ];
};

const buildCycleScopedInvestigation = ({
  siteName,
  utility,
  billingCycle,
  investigation,
}: {
  siteName: string;
  utility: UtilityType;
  billingCycle: PortfolioBillingCycle;
  investigation: UtilityInvestigation;
}): UtilityInvestigation => {
  if (billingCycle === "Current Billing Cycle") {
    return {
      ...investigation,
      trendData: getPeriodData(investigation.trendData, billingCycle),
    };
  }

  const earlierCycleTotal = getEarlierCycleTotal(investigation);

  if (billingCycle === "Previous Billing Cycle") {
    const previousTrend = getPeriodData(investigation.trendData, billingCycle);
    const cycleTotal = investigation.previousCycleTotal;
    const comparisonTotal = earlierCycleTotal;
    const abnormalIndicator = utility === "Electricity"
      ? "Contained source pressure"
      : utility === "Water"
        ? "Baseline drift"
        : "Stable signal";
    const abnormalDetail = utility === "Electricity"
      ? "Previous-cycle demand sat closer to baseline with lower generator escalation."
      : utility === "Water"
        ? "Previous-cycle flow remained contained but still above the earlier baseline."
        : "Previous-cycle gas demand remained controlled across the billing period.";
    const recommendedFocus = utility === "Electricity"
      ? "Validate source mix"
      : utility === "Water"
        ? "Check variance source"
        : "Maintain monitoring";
    const focusDetail = utility === "Electricity"
      ? `Confirm whether ${siteName} required the previous-cycle source mix before escalating the current variance.`
      : utility === "Water"
        ? `Confirm which water source drove the previous-cycle uplift before stepping into field escalation at ${siteName}.`
        : `Use the previous-cycle gas profile as a stable reference point for ${siteName}.`;
    const whatMattersNow = utility === "Electricity"
      ? "This establishes whether the current-cycle shift is a new issue or a continuation of earlier source pressure."
      : utility === "Water"
        ? "This clarifies whether the current water movement is a new abnormality or a carry-over from the previous cycle."
        : "This confirms gas remains a lower-intensity investigation layer for the site.";
    const suggestedNextStep = utility === "Electricity"
      ? "Use the previous-cycle source mix as the reference point before escalating the current electricity movement."
      : utility === "Water"
        ? "Use the previous-cycle variance source as the reference point before escalating the current water movement."
        : "Keep gas in monitor mode and use the previous cycle only as a stability check.";
    const chartNarrative = utility === "Electricity"
      ? "The previous cycle shows a steadier source profile, with generator dependence lower than the current cycle."
      : utility === "Water"
        ? "The previous cycle remained closer to baseline and provides a cleaner comparison point."
        : "The previous gas cycle remained stable and low-volatility.";

    return {
      ...investigation,
      currentCycleTotal: cycleTotal,
      previousCycleTotal: comparisonTotal,
      abnormalIndicator,
      abnormalDetail,
      recommendedFocus,
      focusDetail,
      whatChanged: `${utility} closed the previous billing cycle at ${formatVolume(cycleTotal, investigation.unit)}, compared with ${formatVolume(comparisonTotal, investigation.unit)} in the earlier cycle.`,
      whatMattersNow,
      suggestedNextStep,
      chartNarrative,
      anomalyBadges: [
        { label: "Previous cycle", tone: "stable" },
        { label: utility === "Electricity" ? "Baseline check" : "Reference view", tone: investigation.anomalyTone === "critical" ? "warning" : "stable" },
      ],
      trendData: previousTrend,
      cycleComparison: [
        { label: "Earlier Cycle", total: comparisonTotal },
        { label: "Previous Cycle", total: cycleTotal },
      ],
      sourceSplit: utility === "Electricity"
        ? buildPreviousCycleSourceSplit(investigation.sourceSplit)
        : undefined,
    };
  }

  const oldestReferenceTotal =
    investigation.trendData[0]?.total ?? Math.round(earlierCycleTotal * 0.95);
  const cycleTotal = investigation.currentCycleTotal + investigation.previousCycleTotal + earlierCycleTotal;
  const comparisonTotal =
    investigation.previousCycleTotal + earlierCycleTotal + oldestReferenceTotal;
  const abnormalIndicator = utility === "Electricity"
    ? (investigation.anomalyTone === "improving" ? "Contained multi-cycle trend" : "Sustained uplift")
    : utility === "Water"
      ? (investigation.anomalyTone === "improving" ? "Improving multi-cycle profile" : "Sustained variance")
      : "Stable multi-cycle profile";
  const abnormalDetail = utility === "Electricity"
    ? "The last three billing cycles show whether the electricity shift is sustained rather than isolated."
    : utility === "Water"
      ? "The last three billing cycles clarify whether the water uplift is structural or temporary."
      : "The last three billing cycles confirm gas remains a controlled supporting load.";
  const recommendedFocus = utility === "Electricity"
    ? "Multi-cycle demand pattern"
    : utility === "Water"
      ? "Multi-cycle flow pattern"
      : "Multi-cycle monitoring";
  const focusDetail = utility === "Electricity"
    ? `Confirm whether ${siteName} is carrying a sustained electricity uplift across multiple billing cycles.`
    : utility === "Water"
      ? `Confirm whether ${siteName} is carrying repeated water variance across multiple billing cycles.`
      : `Use the multi-cycle gas view to confirm the site remains operationally stable.`;
  const whatMattersNow = utility === "Electricity"
    ? "This shows whether the current electricity issue is isolated or part of a sustained portfolio exposure pattern."
    : utility === "Water"
      ? "This shows whether water pressure is recurring enough to justify stronger operational follow-up."
      : "This confirms gas remains secondary to the site’s primary operational risks.";
  const suggestedNextStep = utility === "Electricity"
    ? "Use the multi-cycle view to confirm whether the current electricity uplift needs sustained operational intervention."
    : utility === "Water"
      ? "Use the multi-cycle flow pattern to decide whether the current water issue needs escalation."
      : "Continue monitoring gas while keeping operational focus on higher-risk utilities.";
  const chartNarrative = utility === "Electricity"
    ? "The last three billing cycles show a broader electricity pattern, separating sustained uplift from short-cycle volatility."
    : utility === "Water"
      ? "The last three billing cycles give a broader view of whether the water movement is becoming structural."
      : "The last three billing cycles keep gas in context as a stable supporting load.";

  return {
    ...investigation,
    currentCycleTotal: cycleTotal,
    previousCycleTotal: comparisonTotal,
    abnormalIndicator,
    abnormalDetail,
    recommendedFocus,
    focusDetail,
    whatChanged: `${utility} totalled ${formatVolume(cycleTotal, investigation.unit)} across the last three billing cycles, compared with ${formatVolume(comparisonTotal, investigation.unit)} in the prior reference window.`,
    whatMattersNow,
    suggestedNextStep,
    chartNarrative,
    anomalyBadges: [
      { label: "Last 3 cycles", tone: "stable" },
      { label: utility === "Electricity" ? "Sustained view" : "Pattern check", tone: investigation.anomalyTone === "improving" ? "improving" : "warning" },
    ],
    trendData: getPeriodData(investigation.trendData, billingCycle),
    cycleComparison: [
      { label: "Prior 3 Cycles", total: comparisonTotal },
      { label: "Last 3 Cycles", total: cycleTotal },
    ],
    sourceSplit: utility === "Electricity"
      ? buildLastThreeCycleSourceSplit(investigation.sourceSplit)
      : undefined,
  };
};

const roundBaselineValue = (value: number) => {
  if (value >= 1000) return Math.round(value / 100) * 100;
  if (value >= 100) return Math.round(value / 10) * 10;
  return Math.round(value);
};

const formatVolume = (value: number, unit: UnitType) =>
  `${value.toLocaleString("en-ZA")}${unit ? ` ${unit}` : ""}`;

const formatAxisValue = (value: number) => {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value.toString();
};

const formatVariancePercent = (current: number, previous: number) => {
  const delta = ((current - previous) / previous) * 100;
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)}%`;
};

const getVarianceDirection = (current: number, previous: number) => {
  if (current > previous) return "up" as const;
  if (current < previous) return "down" as const;
  return "flat" as const;
};

const getVarianceTone = (tone: InsightTone) => {
  if (tone === "critical") return "negative" as const;
  if (tone === "warning") return "warning" as const;
  if (tone === "improving") return "positive" as const;
  return "neutral" as const;
};

const getCardVariant = (tone: InsightTone) => {
  if (tone === "critical") return "critical" as const;
  if (tone === "warning") return "warning" as const;
  if (tone === "improving") return "success" as const;
  return "default" as const;
};

const getExpectedBaselineContext = (
  utility: UtilityType,
  current: number,
  previous: number,
  unit: UnitType,
) => {
  const factors = baselineRangeFactors[utility];
  const min = roundBaselineValue(previous * factors.min);
  const max = roundBaselineValue(previous * factors.max);

  if (current > max) {
    return {
      min,
      max,
      tone: "warning" as const,
      label: "Above expected baseline",
      detail: `Expected range: ${formatVolume(min, unit)} - ${formatVolume(max, unit)}`,
    };
  }

  if (current < min) {
    return {
      min,
      max,
      tone: "improving" as const,
      label: "Below expected baseline",
      detail: `Expected range: ${formatVolume(min, unit)} - ${formatVolume(max, unit)}`,
    };
  }

  return {
    min,
    max,
    tone: "stable" as const,
    label: "Within expected baseline",
    detail: `Expected range: ${formatVolume(min, unit)} - ${formatVolume(max, unit)}`,
  };
};

const getSourceContributionSummary = (investigation: UtilityInvestigation) => {
  if (!investigation.sourceSplit?.length) return [];

  const previousCycle = investigation.sourceSplit[0];
  const currentCycle = investigation.sourceSplit[investigation.sourceSplit.length - 1];
  const previousTotal = previousCycle.t1 + previousCycle.t2 + previousCycle.solar;
  const currentTotal = currentCycle.t1 + currentCycle.t2 + currentCycle.solar;

  const entries = [
    { key: "t1", label: "T1", current: currentCycle.t1, previous: previousCycle.t1 },
    { key: "t2", label: "T2", current: currentCycle.t2, previous: previousCycle.t2 },
    { key: "solar", label: "Solar", current: currentCycle.solar, previous: previousCycle.solar },
  ];

  return entries.map((entry) => {
    const currentShare = Math.round((entry.current / currentTotal) * 100);
    const previousShare = Math.round((entry.previous / previousTotal) * 100);
    const direction =
      currentShare > previousShare ? "up" : currentShare < previousShare ? "down" : "flat";

    return {
      key: entry.key,
      label: entry.label,
      share: currentShare,
      direction,
    };
  });
};

const getElectricitySourceContext = (investigation: UtilityInvestigation) => {
  const summary = getSourceContributionSummary(investigation);
  const t2 = summary.find((item) => item.key === "t2");

  if (!t2) return null;

  if (t2.direction === "up") {
    return `Generator contribution increased to ${t2.share}% of the current cycle mix.`;
  }

  if (t2.direction === "down") {
    return `Generator contribution eased to ${t2.share}% of the current cycle mix.`;
  }

  return `Generator contribution held at ${t2.share}% of the current cycle mix.`;
};

const getPossibleDrivers = (
  siteName: string,
  utility: UtilityType,
  investigation: UtilityInvestigation,
) => {
  const sourceText = `${investigation.abnormalDetail} ${investigation.focusDetail} ${investigation.whatChanged}`.toLowerCase();
  const badgeLabels = investigation.anomalyBadges.map((badge) => badge.label.toLowerCase());
  const drivers: string[] = [];

  if (utility === "Electricity") {
    if (sourceText.includes("after-hours")) {
      drivers.push("After-hours usage increased.");
    }
    if (badgeLabels.some((label) => label.includes("t2 elevated"))) {
      drivers.push("Generator contribution increased.");
    }
    if (
      badgeLabels.some((label) => label.includes("data gap") || label.includes("meter risk")) ||
      sourceText.includes("stale") ||
      sourceText.includes("visibility")
    ) {
      drivers.push("Meter inconsistency detected.");
    }
    if (investigation.anomalyTone === "improving") {
      drivers.push("Load profile is moving back toward expected operating conditions.");
    }
  }

  if (utility === "Water") {
    if (sourceText.includes("overnight") || sourceText.includes("after-hours")) {
      drivers.push("After-hours usage increased.");
    }
    if (sourceText.includes("washdown")) {
      drivers.push("Operational washdown demand increased.");
    }
    if (investigation.anomalyTone === "improving") {
      drivers.push("Current flow is trending back toward expected operating conditions.");
    }
  }

  if (utility === "Gas") {
    if (sourceText.includes("food-court") || sourceText.includes("kitchen")) {
      drivers.push("Trading activity increased site gas demand.");
    }
    if (investigation.anomalyTone === "stable" || investigation.anomalyTone === "improving") {
      drivers.push("No material abnormal driver has been detected.");
    }
  }

  if (drivers.length === 0) {
    drivers.push(`${siteName} requires targeted review of the current ${utility.toLowerCase()} variance.`);
  }

  return Array.from(new Set(drivers)).slice(0, 3);
};

const getDrawerBreakdownLabel = (selectedUtility: UtilityType, investigation: UtilityInvestigation) => {
  if (selectedUtility === "Electricity") {
    return investigation.actionDefaults.unitOrMeter;
  }

  return investigation.actionDefaults.unitOrMeter;
};

const ConsumptionTooltip = ({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  unit: UnitType;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="space-y-1 rounded-lg border border-surface-border bg-surface-overlay px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-text-token-primary">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {formatVolume(entry.value, unit)}
        </p>
      ))}
    </div>
  );
};

const ConsumptionAnalytics = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const billingCycle = usePortfolioBillingCycle();
  const operations = usePortfolioOperations();
  const [selectedSite, setSelectedSite] = useState<string>("Centurion Mall");
  const [selectedUtility, setSelectedUtility] = useState<UtilityType>("Electricity");
  const [selectedView, setSelectedView] = useState<ViewType>("Trend");
  const [investigationDrawerOpen, setInvestigationDrawerOpen] = useState(false);
  const [drawerContextLabel, setDrawerContextLabel] = useState<string>("Trend");
  const [actionModalState, setActionModalState] = useState<ActionModalState | null>(null);

  const selectedSiteRecord = siteData.find((site) => site.name === selectedSite);
  const selectedSiteBlueprint =
    consumptionBlueprint[selectedSite] ?? consumptionBlueprint["Centurion Mall"];
  const baseInvestigation =
    selectedSiteBlueprint[selectedUtility] ?? selectedSiteBlueprint.Electricity;
  const selectedInvestigation = useMemo(
    () =>
      buildCycleScopedInvestigation({
        siteName: selectedSite,
        utility: selectedUtility,
        billingCycle,
        investigation: baseInvestigation,
      }),
    [baseInvestigation, billingCycle, selectedSite, selectedUtility],
  );
  const trendData = selectedInvestigation.trendData;
  const safeTrendData =
    trendData.length > 0
      ? trendData
      : getPeriodData(baseInvestigation.trendData, "Current Billing Cycle");

  const relevantResponses = useMemo(
    () =>
      operations
        .filter(
          (operation) =>
            operation.siteName === selectedSite &&
            operation.sourceContext === "Consumption Review" &&
            operation.unitOrMeter === selectedInvestigation.actionDefaults.unitOrMeter &&
            operation.status !== "Completed",
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [operations, selectedInvestigation.actionDefaults.unitOrMeter, selectedSite],
  );

  const responseSummary =
    relevantResponses.length > 0
      ? `${relevantResponses.length} active action response${relevantResponses.length === 1 ? "" : "s"} already logged for this investigation.`
      : "No action response has been logged yet for this investigation.";

  const baselineContext = getExpectedBaselineContext(
    selectedUtility,
    selectedInvestigation.currentCycleTotal,
    selectedInvestigation.previousCycleTotal,
    selectedInvestigation.unit,
  );
  const sourceContributionSummary =
    selectedUtility === "Electricity"
      ? getSourceContributionSummary(selectedInvestigation)
      : [];
  const sourceContext =
    selectedUtility === "Electricity"
      ? getElectricitySourceContext(selectedInvestigation)
      : null;
  const selectedSiteUtilityMeterCount =
    selectedSiteRecord?.utilitySplit[selectedUtility] ?? 0;
  const possibleDrivers = getPossibleDrivers(
    selectedSite,
    selectedUtility,
    selectedInvestigation,
  );
  const cycleTotalCardLabel = billingCycle === "Current Billing Cycle"
    ? "Current Cycle Total"
    : billingCycle === "Previous Billing Cycle"
      ? "Previous Cycle Total"
      : "Last 3 Cycle Total";
  const cycleTotalCardLabelMobile = billingCycle === "Current Billing Cycle"
    ? "Current Cycle Total"
    : billingCycle === "Previous Billing Cycle"
      ? "Previous Cycle Total"
      : "Last 3 Cycles Total";
  const varianceCardLabel = billingCycle === "Current Billing Cycle"
    ? "Variance vs Previous Cycle"
    : billingCycle === "Previous Billing Cycle"
      ? "Variance vs Earlier Cycle"
      : "Variance vs Prior 3 Cycles";
  const varianceCardLabelMobile = billingCycle === "Current Billing Cycle"
    ? "Variance vs Prior Cycle"
    : billingCycle === "Previous Billing Cycle"
      ? "Variance vs Earlier Cycle"
      : "Variance vs Prior 3 Cycles";
  const cycleTrendPeriod = billingCycle === "Current Billing Cycle"
    ? "current cycle"
    : billingCycle === "Previous Billing Cycle"
      ? "previous cycle"
      : "last 3 cycles";
  const varianceComparisonPeriod = billingCycle === "Current Billing Cycle"
    ? "previous cycle"
    : billingCycle === "Previous Billing Cycle"
      ? "earlier cycle"
      : "prior 3 cycles";

  const openInvestigationDrawer = (contextLabel: string) => {
    setDrawerContextLabel(contextLabel);
    setInvestigationDrawerOpen(true);
  };

  const openActionResponseModal = (
    title: string,
    description: string,
    overrides?: Partial<PortfolioActionFormValues>,
  ) => {
    setActionModalState({
      title,
      description,
      initialValues: {
        actionType: selectedInvestigation.actionDefaults.actionType,
        site: selectedSite,
        unitOrMeter: selectedInvestigation.actionDefaults.unitOrMeter,
        priority: selectedInvestigation.actionDefaults.priority,
        team: selectedInvestigation.actionDefaults.team,
        preferredTiming: selectedInvestigation.actionDefaults.preferredTiming,
        notes: selectedInvestigation.actionDefaults.notes,
        ...overrides,
      },
    });
  };

  const handleCreateActionResponse = (values: PortfolioActionFormValues) => {
    createPortfolioOperation({
      siteName: values.site,
      unitOrMeter: values.unitOrMeter,
      actionType: values.actionType,
      priority: values.priority,
      team: values.team,
      preferredTiming: values.preferredTiming,
      notes: values.notes,
      sourceContext: "Consumption Review",
    });

    toast.success(
      `Action response created for ${selectedSite} ${selectedUtility.toLowerCase()} review.`,
    );
  };

  const handleRequestTechnicalReview = () => {
    setInvestigationDrawerOpen(false);
    openActionResponseModal(
      "Request Technical Review",
      `Create an analyst-led response for the ${selectedUtility.toLowerCase()} investigation at ${selectedSite}.`,
      {
        actionType: "Request Technical Review",
        team: "Utility Analyst",
        priority:
          selectedInvestigation.anomalyTone === "critical" ? "Critical" : "High",
        preferredTiming:
          selectedInvestigation.anomalyTone === "critical"
            ? "Immediate response"
            : "Within 24 hours",
        notes: `Technical review requested to validate the ${selectedUtility.toLowerCase()} variance and confirm the next operational step for ${selectedSite}.`,
      },
    );
  };

  const handleMonitorOnly = () => {
    setInvestigationDrawerOpen(false);
    openActionResponseModal(
      "Create Action Response",
      `Log a monitoring response for the ${selectedUtility.toLowerCase()} investigation at ${selectedSite}.`,
      {
        actionType: "Monitor Only",
        team: "Metering",
        priority: "Normal",
        preferredTiming: "Next billing cycle",
        notes: `Monitor current ${selectedUtility.toLowerCase()} movement for ${selectedSite} and confirm whether variance persists into the next cycle.`,
      },
    );
  };

  const handleViewMeters = () => {
    setInvestigationDrawerOpen(false);
    navigate(
      `/portfolio/meters?site=${encodeURIComponent(selectedSite)}&type=${encodeURIComponent(selectedUtility)}`,
    );
  };

  const renderTrendChart = () => {
    if (selectedUtility === "Electricity") {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={safeTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
            <XAxis dataKey="period" stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
            <YAxis
              stroke="hsl(215 14% 62%)"
              tick={{ fontSize: 11 }}
              tickFormatter={formatAxisValue}
            />
            <RTooltip content={<ConsumptionTooltip unit={selectedInvestigation.unit} />} />
            <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
            <Area
              type="monotone"
              dataKey="t1"
              stackId="electricity"
              name="T1 Municipal"
              stroke={seriesColors.t1}
              fill={seriesColors.t1}
              fillOpacity={0.18}
            />
            <Area
              type="monotone"
              dataKey="t2"
              stackId="electricity"
              name="T2 Generator"
              stroke={seriesColors.t2}
              fill={seriesColors.t2}
              fillOpacity={0.18}
            />
            <Area
              type="monotone"
              dataKey="solar"
              stackId="electricity"
              name="Solar"
              stroke={seriesColors.solar}
              fill={seriesColors.solar}
              fillOpacity={0.18}
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={safeTrendData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
          <XAxis dataKey="period" stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
          <YAxis
            stroke="hsl(215 14% 62%)"
            tick={{ fontSize: 11 }}
            tickFormatter={formatAxisValue}
          />
          <RTooltip content={<ConsumptionTooltip unit={selectedInvestigation.unit} />} />
          <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="total"
            name={`${selectedUtility} trend`}
            stroke={selectedUtility === "Water" ? seriesColors.t1 : seriesColors.t2}
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="baseline"
            name="Previous-cycle baseline"
            stroke={seriesColors.baseline}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderCycleComparison = () => (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={selectedInvestigation.cycleComparison}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
        <XAxis dataKey="label" stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
        <YAxis
          stroke="hsl(215 14% 62%)"
          tick={{ fontSize: 11 }}
          tickFormatter={formatAxisValue}
        />
        <RTooltip content={<ConsumptionTooltip unit={selectedInvestigation.unit} />} />
        <Bar
          dataKey="total"
          name={`${selectedUtility} total`}
          fill={seriesColors.t1}
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );

  const renderSourceSplit = () => {
    if (selectedUtility !== "Electricity" || !selectedInvestigation.sourceSplit) {
      return (
        <div className="flex h-full flex-col justify-center space-y-4">
          <div className="rounded-xl border border-surface-border bg-surface-overlay/60 p-4">
            <p className="text-small text-text-token-primary">Single-source feed</p>
            <p className="mt-1 text-small text-text-token-secondary">
              {selectedUtility} does not use T1, T2, or solar source attribution in this
              portfolio view. Investigation stays focused on total trend and cycle variance.
            </p>
            <div className="mt-4 h-2 rounded-full bg-surface-border/60">
              <div className="h-2 w-full rounded-full bg-status-info/70" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {selectedInvestigation.cycleComparison.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-surface-border bg-surface-raised/60 p-3"
              >
                <p className="text-xs text-text-token-disabled">{item.label}</p>
                <p className="mt-1 text-sm font-medium text-text-token-primary">
                  {formatVolume(item.total, selectedInvestigation.unit)}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={selectedInvestigation.sourceSplit}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
          <XAxis dataKey="label" stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
          <YAxis
            stroke="hsl(215 14% 62%)"
            tick={{ fontSize: 11 }}
            tickFormatter={formatAxisValue}
          />
          <RTooltip content={<ConsumptionTooltip unit={selectedInvestigation.unit} />} />
          <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
          <Bar
            dataKey="t1"
            name="T1 Municipal"
            stackId="source"
            fill={seriesColors.t1}
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="t2"
            name="T2 Generator"
            stackId="source"
            fill={seriesColors.t2}
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="solar"
            name="Solar"
            stackId="source"
            fill={seriesColors.solar}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderChart = () => {
    if (selectedView === "Trend") return renderTrendChart();
    if (selectedView === "Cycle Comparison") return renderCycleComparison();
    return renderSourceSplit();
  };

  const UtilityIcon = utilityMeta[selectedUtility].icon;
  const varianceDirection = getVarianceDirection(
    selectedInvestigation.currentCycleTotal,
    selectedInvestigation.previousCycleTotal,
  );
  const varianceTone = getVarianceTone(selectedInvestigation.anomalyTone);
  const activeResponse = relevantResponses[0];

  return (
    <div className="space-y-section pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-0">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-2.5">
          <h2 className="text-heading">Consumption</h2>
          <p className="max-w-3xl text-small leading-6 text-text-token-secondary">
            Investigate utility movement through trend, source insight, and the next
            operational response for {getPortfolioBillingCycleContextLabel(billingCycle)}.
          </p>
        </div>
        <div className="grid w-full max-w-sm grid-cols-1 gap-1.5 rounded-xl border border-surface-border/80 bg-surface-overlay/65 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:hidden">
          {portfolioBillingCycles.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={billingCycle === value ? "default" : "ghost"}
              className="h-8 justify-start rounded-lg px-3 text-left text-xs leading-5"
              onClick={() => setPortfolioBillingCycle(value)}
            >
              {value}
            </Button>
          ))}
        </div>
        <div className="hidden flex-wrap gap-1 self-start rounded-full border border-surface-border/80 bg-surface-overlay/60 p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:flex">
          {portfolioBillingCycles.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={billingCycle === value ? "default" : "ghost"}
              className="h-7 whitespace-nowrap rounded-full px-3 text-xs"
              onClick={() => setPortfolioBillingCycle(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-surface-border bg-surface-raised/92 p-card-pad shadow-none">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <p className="text-micro text-text-token-disabled">SITE</p>
            <Select value={selectedSite} onValueChange={setSelectedSite}>
              <SelectTrigger className="border-surface-border bg-surface-overlay text-text-token-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                {siteNames.map((siteName) => (
                  <SelectItem key={siteName} value={siteName}>
                    {siteName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p className="text-micro text-text-token-disabled">UTILITY</p>
            <Select
              value={selectedUtility}
              onValueChange={(value) => setSelectedUtility(value as UtilityType)}
            >
              <SelectTrigger className="border-surface-border bg-surface-overlay text-text-token-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                {utilityOptions.map((utility) => (
                  <SelectItem key={utility} value={utility}>
                    {utility}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p className="text-micro text-text-token-disabled">VIEW</p>
            <Select value={selectedView} onValueChange={(value) => setSelectedView(value as ViewType)}>
              <SelectTrigger className="border-surface-border bg-surface-overlay text-text-token-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-surface-border bg-surface-overlay text-text-token-primary">
                {viewOptions.map((view) => (
                  <SelectItem key={view} value={view}>
                    {view}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-component sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          label={isMobile ? cycleTotalCardLabelMobile : cycleTotalCardLabel}
          value={selectedInvestigation.currentCycleTotal.toLocaleString("en-ZA")}
          unit={selectedInvestigation.unit}
          subtitle={`${selectedSite} ${selectedUtility.toLowerCase()} review · ${selectedSiteUtilityMeterCount} meters`}
          trendDirection="flat"
          trendValue=""
          trendPeriod={cycleTrendPeriod}
          trendLabel={`${billingCycle} under review`}
          icon={UtilityIcon}
          iconClassName={utilityMeta[selectedUtility].color}
        />
        <KPICard
          label={isMobile ? varianceCardLabelMobile : varianceCardLabel}
          value={formatVariancePercent(
            selectedInvestigation.currentCycleTotal,
            selectedInvestigation.previousCycleTotal,
          )}
          subtitle={`${Math.abs(
            selectedInvestigation.currentCycleTotal -
              selectedInvestigation.previousCycleTotal,
          ).toLocaleString("en-ZA")} ${selectedInvestigation.unit} movement`}
          trendDirection={varianceDirection}
          trendValue={formatVariancePercent(
            selectedInvestigation.currentCycleTotal,
            selectedInvestigation.previousCycleTotal,
          )}
          trendPeriod={varianceComparisonPeriod}
          trendLabel={`${formatVariancePercent(
            selectedInvestigation.currentCycleTotal,
            selectedInvestigation.previousCycleTotal,
          )} vs ${varianceComparisonPeriod}`}
          trendTone={varianceTone}
          variant={getCardVariant(selectedInvestigation.anomalyTone)}
        />
        <KPICard
          label={isMobile ? "Abnormal Change" : "Abnormal Change Indicator"}
          value={selectedInvestigation.abnormalIndicator}
          subtitle={`${selectedInvestigation.abnormalDetail} ${baselineContext.label}.`}
          trendDirection={varianceDirection}
          trendValue={selectedInvestigation.abnormalIndicator}
          trendPeriod="investigation signal"
          trendLabel={baselineContext.detail}
          trendTone={varianceTone}
          variant={getCardVariant(selectedInvestigation.anomalyTone)}
          icon={TrendingUp}
        />
        <KPICard
          label={isMobile ? "Focus" : "Recommended Focus"}
          value={selectedInvestigation.recommendedFocus}
          subtitle={selectedInvestigation.focusDetail}
          trendDirection="flat"
          trendValue=""
          trendPeriod="next step"
          trendLabel="Suggested first review"
          trendTone="neutral"
        />
      </div>

      <div className="grid grid-cols-1 gap-component lg:grid-cols-[1fr_380px]">
        <Card className="border-surface-border bg-surface-raised p-card-pad shadow-none">
          <div className="flex flex-col gap-4 sm:gap-5">
            <div className="flex flex-col gap-2.5 sm:gap-3 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-1.5">
                <p className="text-micro text-text-token-disabled">INVESTIGATION VIEW</p>
                <h3 className="text-base font-medium text-text-token-primary">{selectedView}</h3>
                <p className="text-small leading-6 text-text-token-secondary">
                  {selectedSite} · {selectedUtility} · {selectedSiteUtilityMeterCount} meters · {getPortfolioBillingCycleContextLabel(billingCycle)}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 sm:gap-2">
                  <Badge className={viewToneClassNames[baselineContext.tone]}>
                    {baselineContext.label}
                  </Badge>
                  <div className="rounded-full border border-surface-border bg-surface-overlay/80 px-3 py-1 text-xs text-text-token-secondary">
                    {baselineContext.detail}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {selectedInvestigation.anomalyBadges.map((badge) => (
                  <button
                    key={badge.label}
                    type="button"
                    onClick={() => openInvestigationDrawer(badge.label)}
                    className="transition-transform duration-150 hover:scale-[1.02]"
                  >
                    <Badge className={viewToneClassNames[badge.tone]}>{badge.label}</Badge>
                  </button>
                ))}
              </div>
            </div>

            <p className="max-w-3xl text-small leading-6 text-text-token-secondary">
              {selectedInvestigation.chartNarrative}
            </p>

            {selectedUtility === "Electricity" && sourceContributionSummary.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {sourceContributionSummary.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-full border border-surface-border bg-surface-overlay/70 px-3 py-1 text-xs text-text-token-secondary"
                  >
                    {item.label}: {item.share}%{" "}
                    <span
                      className={
                        item.direction === "up"
                          ? "text-status-warning"
                          : item.direction === "down"
                            ? "text-status-success"
                            : "text-text-token-disabled"
                      }
                    >
                      {item.direction === "up" ? "↑" : item.direction === "down" ? "↓" : "→"}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <p className="text-[11px] text-text-token-disabled sm:text-xs">
              Click the chart or an anomaly signal to investigate further.
            </p>

            <div
              role="button"
              tabIndex={0}
              onClick={() => openInvestigationDrawer(selectedView)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openInvestigationDrawer(selectedView);
                }
              }}
              className="h-[360px] cursor-pointer rounded-xl border border-transparent transition-colors hover:border-surface-border/80 focus:outline-none focus:ring-2 focus:ring-accent-brand/30"
            >
              {safeTrendData.length > 0 ? (
                renderChart()
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl border border-surface-border bg-surface-overlay/40 px-6 text-center">
                  <p className="max-w-sm text-small text-text-token-secondary">
                    No utility trend data is available for the selected billing cycle. Adjust the cycle context or continue with the investigation summary.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="space-y-4 sm:space-y-5">
          <InsightCard
            title="Investigation Summary"
            narratives={[]}
            showRegenerate={false}
            sections={[
              {
                title: "WHAT CHANGED",
                detail: selectedInvestigation.whatChanged,
              },
              {
                title: "WHAT MATTERS NOW",
                detail: [
                  selectedInvestigation.whatMattersNow,
                  sourceContext,
                  activeResponse ? responseSummary : null,
                ]
                  .filter(Boolean)
                  .join(" "),
              },
              {
                title: "SUGGESTED NEXT STEP",
                detail: selectedInvestigation.suggestedNextStep,
              },
            ]}
            suggestedActions={[
              {
                label: "Create Action Response",
                onClick: () =>
                  openActionResponseModal(
                    "Create Action Response",
                    `Log an operational response for the ${selectedUtility.toLowerCase()} investigation at ${selectedSite}.`,
                  ),
              },
            ]}
            actionsLabel="NEXT ACTION"
            className="border border-surface-border/80 bg-surface-raised shadow-none"
            paddingClassName="px-5 py-4"
            sectionsClassName="space-y-5"
            sectionClassName="space-y-1.5"
            sectionTitleClassName="text-[0.68rem] uppercase tracking-[0.16em] text-text-token-disabled"
            sectionDetailClassName="mt-0 text-sm leading-6 text-text-token-secondary"
            actionButtonClassName="w-full justify-between border-accent-brand/30 bg-transparent text-accent-brand shadow-none hover:bg-accent-brand/10 hover:text-white"
          />

          {activeResponse ? (
            <Card className="border-status-info/20 bg-status-info/8 p-card-pad shadow-none">
              <div className="space-y-1.5">
                <p className="text-micro text-text-token-disabled">ACTIVE RESPONSE</p>
                <p className="text-sm font-medium text-text-token-primary">
                {activeResponse.actionType} · {activeResponse.status}
                </p>
                <p className="text-xs leading-5 text-text-token-secondary">
                  {activeResponse.team} · {activeResponse.preferredTiming}
                </p>
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      <Sheet open={investigationDrawerOpen} onOpenChange={setInvestigationDrawerOpen}>
        <SheetContent
          side="right"
          className="w-full border-surface-border bg-surface-raised text-text-token-primary shadow-[0_28px_80px_rgba(0,0,0,0.46)] sm:max-w-[560px]"
        >
          <SheetHeader className="space-y-3 border-b border-surface-border pb-4">
            <div className="flex flex-wrap gap-2">
              <Badge className={viewToneClassNames[selectedInvestigation.anomalyTone]}>
                {drawerContextLabel}
              </Badge>
              <Badge className={viewToneClassNames[baselineContext.tone]}>
                {baselineContext.label}
              </Badge>
            </div>
            <SheetTitle className="text-heading text-text-token-primary">
              Investigation Detail
            </SheetTitle>
            <SheetDescription className="text-small text-text-token-secondary">
              Go deeper on the current {selectedUtility.toLowerCase()} signal before deciding on
              the next action response.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-5">
            <section className="space-y-3">
              <p className="text-micro text-text-token-disabled">CONTEXT</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                  <p className="text-xs text-text-token-disabled">Site</p>
                  <p className="mt-1 text-sm font-medium text-text-token-primary">{selectedSite}</p>
                </div>
                <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                  <p className="text-xs text-text-token-disabled">Utility</p>
                  <p className="mt-1 text-sm font-medium text-text-token-primary">
                    {selectedUtility}
                  </p>
                </div>
                <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                  <p className="text-xs text-text-token-disabled">Time Range</p>
                  <p className="mt-1 text-sm font-medium text-text-token-primary">
                    {getPortfolioBillingCycleDisplayLabel(billingCycle)}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <p className="text-micro text-text-token-disabled">BREAKDOWN</p>
              {selectedUtility === "Electricity" && sourceContributionSummary.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {sourceContributionSummary.map((item) => (
                      <div
                        key={item.key}
                        className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3"
                      >
                        <p className="text-xs text-text-token-disabled">{item.label}</p>
                        <p className="mt-1 text-sm font-medium text-text-token-primary">
                          {item.share}% of current cycle
                        </p>
                        <p className="mt-1 text-xs text-text-token-secondary">
                          {item.direction === "up"
                            ? "Share increased"
                            : item.direction === "down"
                              ? "Share eased"
                              : "Share unchanged"}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                    <p className="text-xs text-text-token-disabled">Top contributing unit / meter</p>
                    <p className="mt-1 text-sm font-medium text-text-token-primary">
                      {getDrawerBreakdownLabel(selectedUtility, selectedInvestigation)}
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                  <p className="text-xs text-text-token-disabled">Top variance source</p>
                  <p className="mt-1 text-sm font-medium text-text-token-primary">
                    {getDrawerBreakdownLabel(selectedUtility, selectedInvestigation)}
                  </p>
                  <p className="mt-1 text-xs text-text-token-secondary">
                    Variance vs previous cycle:{" "}
                    {formatVolume(
                      selectedInvestigation.currentCycleTotal -
                        selectedInvestigation.previousCycleTotal,
                      selectedInvestigation.unit,
                    )}
                  </p>
                </div>
              )}
            </section>

            <section className="space-y-3">
              <p className="text-micro text-text-token-disabled">POSSIBLE DRIVERS</p>
              <div className="space-y-2">
                {possibleDrivers.map((driver) => (
                  <div
                    key={driver}
                    className="rounded-xl border border-surface-border bg-surface-overlay/70 px-3 py-2 text-sm text-text-token-secondary"
                  >
                    {driver}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <p className="text-micro text-text-token-disabled">ACTION CONTEXT</p>
              <div className="rounded-xl border border-surface-border bg-surface-overlay/70 p-3">
                <p className="text-sm text-text-token-primary">{baselineContext.detail}</p>
                <p className="mt-1 text-xs text-text-token-secondary">
                  {selectedInvestigation.focusDetail}
                </p>
              </div>
            </section>
          </div>

          <SheetFooter className="border-t border-surface-border pt-4">
            <Button
              variant="outline"
              className="border-surface-border bg-transparent text-text-token-secondary hover:bg-surface-overlay hover:text-text-token-primary"
              onClick={handleMonitorOnly}
            >
              Monitor Only
            </Button>
            <Button
              variant="outline"
              className="border-surface-border bg-transparent text-text-token-secondary hover:bg-surface-overlay hover:text-text-token-primary"
              onClick={handleRequestTechnicalReview}
            >
              Request Technical Review
            </Button>
            <Button onClick={handleViewMeters}>
              View Meters
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <PortfolioActionModal
        open={Boolean(actionModalState)}
        onOpenChange={(open) => {
          if (!open) {
            setActionModalState(null);
          }
        }}
        title={actionModalState?.title ?? "Create Action Response"}
        description={
          actionModalState?.description ??
          `Log an operational response for the ${selectedUtility.toLowerCase()} investigation at ${selectedSite}.`
        }
        initialValues={
          actionModalState?.initialValues ?? {
            actionType: selectedInvestigation.actionDefaults.actionType,
            site: selectedSite,
            unitOrMeter: selectedInvestigation.actionDefaults.unitOrMeter,
            priority: selectedInvestigation.actionDefaults.priority,
            team: selectedInvestigation.actionDefaults.team,
            preferredTiming: selectedInvestigation.actionDefaults.preferredTiming,
            notes: selectedInvestigation.actionDefaults.notes,
          }
        }
        onSubmit={handleCreateActionResponse}
      />
    </div>
  );
};

export default ConsumptionAnalytics;
