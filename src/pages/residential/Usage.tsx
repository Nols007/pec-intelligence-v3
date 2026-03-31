import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Droplets, Flame, Zap } from "lucide-react";
import { toast } from "sonner";
import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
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
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";

type UsageMode = "live-view" | "this-cycle" | "trend-view" | "forecast";

type ChartPoint = {
  label: string;
  kWh: number;
  cost: number;
};

type UsageNavigationState = {
  focusUtility?: "electricity" | "water" | "gas";
};

type ModeConfig = {
  chartTitle: string;
  chartLabel: string;
  xAxisLabel: string;
  yAxisLabel: string;
  data: ChartPoint[];
  peakMarker: { label: string; kWh: number; text: string };
  aboveNormalRange?: { start: string; end: string; label: string };
  primaryCard: {
    label: string;
    value: string;
    subtitle: string;
    trendValue: string;
    trendPeriod: string;
  };
  comparisonCard: {
    label: string;
    value: string;
    subtitle: string;
    trendValue: string;
    trendPeriod: string;
  };
  insights: string[];
};

const BILLING_CYCLE_DAYS = 18;

const parseRandValue = (value: string) => Number(value.replace(/[^\d.]/g, "")) || 0;

const formatShortDate = (date: Date) =>
  date.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
  });

const formatUtilitySignal = (signal: string) =>
  signal.trim().replace(/\bm3\b/g, "m³");

const getUtilityContextText = (
  utility: ReturnType<typeof useSelectedUnit>["usage"]["utilityIntelligence"][number],
  cycleDays: number = BILLING_CYCLE_DAYS,
) => {
  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return `No gas used over the last ${cycleDays} days (current billing cycle)`;
  }

  return `${formatUtilitySignal(utility.signal)} used over the last ${cycleDays} days (current billing cycle)`;
};

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: ChartPoint }>;
  label?: string;
}) => {
  if (!active || !payload?.length || !label) return null;

  return (
    <div className="bg-surface-overlay border border-surface-border rounded-lg px-3 py-2 text-sm">
      <p className="text-text-token-primary font-medium">{label}</p>
      <p className="text-text-token-secondary">{payload[0].value} kWh</p>
      <p className="text-text-token-secondary">R {payload[0].payload.cost}</p>
    </div>
  );
};

const ResidentialUsage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedUnit = useSelectedUnit();
  const [mode, setMode] = useState<UsageMode>("this-cycle");
  const [optimiseModalOpen, setOptimiseModalOpen] = useState(false);
  const [simulateModalOpen, setSimulateModalOpen] = useState(false);
  const electricitySectionRef = useRef<HTMLDivElement | null>(null);
  const utilitySectionRefs = useRef<Record<"water" | "gas", HTMLDivElement | null>>({
    water: null,
    gas: null,
  });
  const navigationState = (location.state ?? null) as UsageNavigationState | null;

  const currentCycleData: ChartPoint[] = selectedUnit.usage.dailyData.map((point) => ({
    label: `${point.day} Mar`,
    kWh: point.kWh,
    cost: point.cost,
  }));

  const liveViewData: ChartPoint[] = [
    { label: "00:00", kWh: 0.8, cost: 2 },
    { label: "02:00", kWh: 1.4, cost: 3 },
    { label: "04:00", kWh: 1.3, cost: 3 },
    { label: "06:00", kWh: 0.9, cost: 2 },
    { label: "08:00", kWh: 0.6, cost: 1 },
    { label: "10:00", kWh: 0.5, cost: 1 },
    { label: "12:00", kWh: 0.7, cost: 2 },
    { label: "14:00", kWh: 0.6, cost: 1 },
    { label: "16:00", kWh: 0.8, cost: 2 },
    { label: "18:00", kWh: 1.0, cost: 2 },
    { label: "20:00", kWh: 1.1, cost: 2 },
    { label: "22:00", kWh: 0.9, cost: 2 },
  ];

  const trendViewData: ChartPoint[] = [
    { label: "Jan 2026", kWh: 8.8, cost: 558 },
    { label: "Feb 2026", kWh: 9.6, cost: 573 },
    { label: "Mar 2026", kWh: 10.4, cost: 625 },
  ];

  const forecastData: ChartPoint[] = [
    { label: "Week 1", kWh: 10.1, cost: 142 },
    { label: "Week 2", kWh: 10.4, cost: 148 },
    { label: "Week 3", kWh: 10.8, cost: 152 },
    { label: "Week 4", kWh: 10.2, cost: 144 },
  ];

  const projectedSpend = parseRandValue(selectedUnit.usage.projectedCycleCost);
  const optimisationSaving = 58;
  const optimisedProjectedSpend = projectedSpend - optimisationSaving;
  const baseBalanceDays = Number(selectedUnit.home.balanceSubtitle.match(/(\d+)/)?.[1] ?? "7");
  const extendedBalanceDays = baseBalanceDays + 3;
  const today = new Date();
  const forecastStart = new Date(today);
  forecastStart.setDate(today.getDate() + 1);
  const forecastEnd = new Date(today);
  forecastEnd.setDate(today.getDate() + 30);
  const forecastDateRange = `${formatShortDate(forecastStart)} - ${formatShortDate(forecastEnd)}`;
  const recentTwoWeeks = selectedUnit.usage.dailyData.slice(-14);
  const recentAverage = recentTwoWeeks.reduce((sum, point) => sum + point.kWh, 0) / recentTwoWeeks.length;
  const recentVariance = recentTwoWeeks.reduce((sum, point) => sum + Math.abs(point.kWh - recentAverage), 0) / recentTwoWeeks.length;
  const forecastConfidence = recentVariance <= 1.35
    ? {
        value: "High",
        detail: "Stable pattern detected",
        trendValue: "14-day pattern",
      }
    : {
        value: "Medium",
        detail: "Usage variability increasing",
        trendValue: "14-day pattern",
      };

  const getUtilityIcon = (utilityType: "electricity" | "water" | "gas") => {
    if (utilityType === "electricity") {
      return <Zap className="w-4 h-4 text-status-warning" />;
    }

    return utilityType === "water"
      ? <Droplets className="w-4 h-4 text-status-info" />
      : <Flame className="w-4 h-4 text-text-token-disabled" />;
  };

  const getUtilityStatusClass = (riskLevel: string) => {
    if (riskLevel === "Leak Risk") {
      return "bg-status-critical/15 text-status-critical border-status-critical/30";
    }

    if (riskLevel === "Risk") {
      return "bg-status-critical/15 text-status-critical border-status-critical/30";
    }

    if (riskLevel === "Elevated") {
      return "bg-status-warning/15 text-status-warning border-status-warning/30";
    }

    if (riskLevel === "Neutral") {
      return "bg-surface-base text-text-token-secondary border-surface-border";
    }

    return "bg-status-success/15 text-status-success border-status-success/30";
  };

  const modeConfig: Record<UsageMode, ModeConfig> = {
    "live-view": {
      chartTitle: "Today's Usage Pattern (Real-Time)",
      chartLabel: "LIVE ELECTRICITY LOAD (kWh)",
      xAxisLabel: "Date",
      yAxisLabel: "kWh per day",
      data: liveViewData,
      peakMarker: { label: "02:00", kWh: 1.4, text: "Peak Usage" },
      aboveNormalRange: { start: "02:00", end: "04:00", label: "Above Normal" },
      primaryCard: {
        label: "Estimated Spend Today",
        value: "R 23",
        subtitle: "29 Mar 2026 · Slightly above your usual daily pattern",
        trendValue: "R 3",
        trendPeriod: "usual day",
      },
      comparisonCard: {
        label: "Night Usage Impact",
        value: "+ R 6",
        subtitle: "Most of today's uplift came from the 01:00-04:00 window",
        trendValue: "31%",
        trendPeriod: "night load",
      },
      insights: [
        "What happened: usage lifted overnight before settling back into a normal daytime rhythm. Why it matters: repeated night-time uplift quietly chips away at prepaid balance. What action is recommended: use the night-usage plan now and re-check the same window tomorrow. Potential benefit: you can stop avoidable overnight spend before it turns into a recurring weekly drain.",
        "What happened: today's extra cost is coming from a short overnight burst instead of all-day demand. Why it matters: that usually means the issue is targeted and fixable. What action is recommended: check geyser timing first before changing anything else. Potential benefit: you recover spend without needing to change normal daytime usage.",
        "What happened: the live pattern is not critical yet, but it matches the same night-time signal seen earlier this week. Why it matters: repeated overnight spikes increase the chance of an unexpected low-balance moment. What action is recommended: lock in the night-usage adjustment and escalate to inspection if it repeats tomorrow. Potential benefit: you reduce short-term risk before it becomes a supply problem.",
      ],
    },
    "this-cycle": {
      chartTitle: "Electricity Usage – Current Billing Cycle",
      chartLabel: "DAILY ELECTRICITY (kWh)",
      xAxisLabel: "Day of cycle",
      yAxisLabel: "kWh per day",
      data: currentCycleData,
      peakMarker: { label: "15 Mar", kWh: 14.1, text: "Peak Usage" },
      aboveNormalRange: { start: "14 Mar", end: "16 Mar", label: "Above Normal" },
      primaryCard: {
        label: "Estimated Monthly Spend",
        value: selectedUnit.usage.projectedCycleCost,
        subtitle: "March 2026 Billing Cycle · Based on current usage trend",
        trendValue: selectedUnit.usage.projectedCycleTrendValue,
        trendPeriod: "previous billing cycle",
      },
      comparisonCard: {
        label: "vs Previous Billing Cycle",
        value: selectedUnit.usage.comparisonValue,
        subtitle: "A few heavier overnight days are driving the increase",
        trendValue: selectedUnit.usage.comparisonTrendValue,
        trendPeriod: selectedUnit.usage.comparisonPeriod,
      },
      insights: [
        "What happened: the current billing cycle is running slightly above normal because a few overnight spikes are lifting the total. Why it matters: prepaid balance will fall faster even though daytime use still looks steady. What action is recommended: optimise night usage now, then book a smart inspection if the geyser or another overnight appliance may be running outside its usual times. Potential benefit: acting now lowers the risk of a late-cycle balance squeeze.",
        "What happened: the cost signal is coming from repeated after-hours uplift rather than one-off heavy days. Why it matters: that kind of pattern often stays hidden until the monthly spend lands higher than expected. What action is recommended: start with a timing adjustment for night heating and monitor the next few days. Potential benefit: you can pull the cycle back toward plan before the overrun becomes locked in.",
        "What happened: the cycle is still manageable, but the same overnight profile is showing up often enough to need attention. Why it matters: if left alone, it can turn a modest overrun into a low-balance risk near month-end. What action is recommended: run the savings simulation now and schedule inspection if you want the root cause confirmed. Potential benefit: you reduce both current spend and the risk of another surprise top-up.",
      ],
    },
    "trend-view": {
      chartTitle: "3-Month Usage Trend",
      chartLabel: "MONTHLY ELECTRICITY TREND",
      xAxisLabel: "Date",
      yAxisLabel: "kWh per day",
      data: trendViewData,
      peakMarker: { label: "Mar 2026", kWh: 10.4, text: "Peak Usage" },
      aboveNormalRange: { start: "Feb 2026", end: "Mar 2026", label: "Above Normal" },
      primaryCard: {
        label: "Estimated Monthly Spend",
        value: "R 625",
        subtitle: "March 2026 Billing Cycle · Highest month in the current trend",
        trendValue: "+ R 67",
        trendPeriod: "since Jan 2026",
      },
      comparisonCard: {
        label: "Trend Direction",
        value: "Moderately Up",
        subtitle: "The rise looks steady, which points to a recurring timing issue",
        trendValue: "12%",
        trendPeriod: "3 months",
      },
      insights: [
        "What happened: usage has been edging upward month by month instead of jumping all at once. Why it matters: that usually means one routine load is running longer each week. What action is recommended: focus on overnight scheduling first, especially the geyser timer or any automatic appliance. Potential benefit: a single timing fix can stop the extra spend from becoming the new normal.",
        "What happened: the longer-view trend shows a gentle climb rather than a sudden step-change in household demand. Why it matters: that makes the cause easier to isolate while it is still manageable. What action is recommended: keep daytime habits as they are and target the overnight load only. Potential benefit: you reduce waste without disrupting the rest of the home.",
        "What happened: March is now the highest month in the recent trend. Why it matters: recurring uplift often becomes expensive before it feels obvious day to day. What action is recommended: use the optimisation guidance first, then book a smart inspection if you want the cause confirmed. Potential benefit: early action helps avoid carrying the same overspend into the next cycle.",
      ],
    },
    forecast: {
      chartTitle: "Projected Usage & Cost (Next 30 Days)",
      chartLabel: "FORECAST ELECTRICITY (kWh)",
      xAxisLabel: "Date",
      yAxisLabel: "kWh per day",
      data: forecastData,
      peakMarker: { label: "Week 3", kWh: 10.8, text: "Peak Usage" },
      aboveNormalRange: { start: "Week 2", end: "Week 3", label: "Above Normal" },
      primaryCard: {
        label: `Forecast: ${forecastDateRange}`,
        value: "R 610",
        subtitle: "Based on your last 14 days of usage behaviour",
        trendValue: "R 15",
        trendPeriod: "current billing cycle",
      },
      comparisonCard: {
        label: "Forecast Confidence",
        value: forecastConfidence.value,
        subtitle: `Confidence: ${forecastConfidence.value} (${forecastConfidence.detail})`,
        trendValue: forecastConfidence.trendValue,
        trendPeriod: "recent pattern",
      },
      insights: [
        "What happened: the forecast expects usage to stay slightly elevated because the same overnight spikes are likely to repeat. Why it matters: that keeps pressure on prepaid balance without adding useful comfort or convenience. What action is recommended: optimise night usage now because the model shows a clear saving opportunity. Potential benefit: you avoid carrying the same hidden inefficiency into the next 30 days.",
        "What happened: the next 30 days look fairly stable overall, but the night-time profile is still doing most of the extra work. Why it matters: stable patterns are easier to correct because they usually come from one timer or routine setting. What action is recommended: use the savings simulation, then decide whether to confirm the cause through inspection. Potential benefit: you can act with confidence instead of waiting for the next bill to expose the issue.",
        "What happened: the forecast is not flagging a major spike, but it is showing repeated low-grade inefficiency. Why it matters: that kind of drift is easy to ignore and expensive to carry month after month. What action is recommended: tighten the night schedule now and escalate only if the live view keeps showing the same 01:00-04:00 uplift. Potential benefit: you reduce waste early without overreacting to a manageable pattern.",
      ],
    },
  };

  const currentMode = modeConfig[mode];
  const xAxisInterval = mode === "this-cycle" ? 4 : mode === "live-view" ? 1 : 0;
  const xAxisTickFormatter = (value: string) => {
    if (mode === "this-cycle") return value.replace(" Mar", "");
    if (mode === "trend-view") return value.slice(0, 3);
    return value;
  };
  const secondaryUtilityCards = selectedUnit.usage.utilityIntelligence.filter(
    (utility) => utility.utilityType !== "electricity",
  );

  const focusUtilitySection = (focusUtility: "electricity" | "water" | "gas") => {
    const target = focusUtility === "electricity"
      ? electricitySectionRef.current
      : utilitySectionRefs.current[focusUtility];

    if (!target) return;

    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  useEffect(() => {
    if (!navigationState?.focusUtility) return;

    focusUtilitySection(navigationState.focusUtility);
  }, [navigationState?.focusUtility]);

  const handleOptimiseNightUsage = () => {
    setOptimiseModalOpen(true);
  };

  const handleScheduleInspection = () => {
    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext: selectedUnit.displayName,
        category: "Inspection Request",
        description: "Issue: Night usage anomaly. Request smart inspection for elevated overnight usage and possible geyser timing issue.",
      },
    });
  };

  const handleUtilityAction = (action?: {
    actionType?: "topup" | "optimise" | "support" | "view-electricity" | "view-water" | "view-gas";
    supportAction?: {
      category: string;
      issueType?: string;
      description: string;
    };
  }) => {
    if (!action?.actionType) return;

    if (action.actionType === "topup") {
      toast.info("Top up is available from the Home screen.");
      return;
    }

    if (action.actionType === "optimise") {
      setOptimiseModalOpen(true);
      return;
    }

    if (action.actionType === "view-electricity") {
      focusUtilitySection("electricity");
      return;
    }

    if (action.actionType === "view-water") {
      focusUtilitySection("water");
      return;
    }

    if (action.actionType === "view-gas") {
      focusUtilitySection("gas");
      return;
    }

    handleSupportAction(action.supportAction);
  };

  const handleSupportAction = (supportAction?: {
    category: string;
    issueType?: string;
    description: string;
  }) => {
    if (!supportAction) return;

    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        unitContext: selectedUnit.displayName,
        category: supportAction.category,
        issueType: supportAction.issueType,
        description: supportAction.description,
      },
    });
  };

  const handleSimulateSavings = () => {
    setSimulateModalOpen(true);
  };

  const handleApplyOptimisation = () => {
    setOptimiseModalOpen(false);
    toast.success("Night-usage optimisation plan prepared for this unit.");
  };

  const handleKeepSavingsScenario = () => {
    setSimulateModalOpen(false);
    toast.success("Savings scenario saved for review.");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-heading">Usage</h1>
        <Select value={mode} onValueChange={(value) => setMode(value as UsageMode)}>
          <SelectTrigger className="w-36 bg-surface-raised border-surface-border text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="live-view">Live View</SelectItem>
            <SelectItem value="this-cycle">Current Billing Cycle</SelectItem>
            <SelectItem value="trend-view">Trend View</SelectItem>
            <SelectItem value="forecast">Forecast</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chart */}
      <div ref={electricitySectionRef}>
        <Card className="p-4 bg-surface-raised border-surface-border">
        <p className="text-micro text-text-token-disabled mb-3">{currentMode.chartLabel}</p>
        <p className="text-body text-text-token-primary mb-3">{currentMode.chartTitle}</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={currentMode.data} margin={{ top: 20, right: 12, left: 4, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
              <XAxis
                dataKey="label"
                interval={xAxisInterval}
                minTickGap={12}
                stroke="hsl(215 14% 62%)"
                tick={{ fontSize: 10 }}
                tickFormatter={xAxisTickFormatter}
                label={{ value: currentMode.xAxisLabel, position: "insideBottom", offset: -8, fill: "hsl(215 14% 62%)", fontSize: 10 }}
              />
              <YAxis
                stroke="hsl(215 14% 62%)"
                tick={{ fontSize: 10 }}
                width={34}
                label={{ value: currentMode.yAxisLabel, angle: -90, position: "insideLeft", fill: "hsl(215 14% 62%)", fontSize: 10 }}
              />
              <RTooltip content={<CustomTooltip />} />
              {currentMode.aboveNormalRange && (
                <ReferenceArea
                  x1={currentMode.aboveNormalRange.start}
                  x2={currentMode.aboveNormalRange.end}
                  fill="hsl(225 75% 55%)"
                  fillOpacity={0.08}
                  label={{ value: currentMode.aboveNormalRange.label, position: "insideTop", fill: "hsl(215 14% 62%)", fontSize: 10 }}
                />
              )}
              <ReferenceDot
                x={currentMode.peakMarker.label}
                y={currentMode.peakMarker.kWh}
                r={4}
                fill="hsl(225 75% 55%)"
                stroke="hsl(225 75% 55%)"
                label={{ value: currentMode.peakMarker.text, position: "top", fill: "hsl(215 14% 62%)", fontSize: 10 }}
              />
              <Line
                type="monotone"
                dataKey="kWh"
                stroke="hsl(225 75% 55%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(225 75% 55%)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        </Card>
      </div>

      {/* KPIs */}
      <KPICard
        label={currentMode.primaryCard.label}
        value={currentMode.primaryCard.value}
        subtitle={currentMode.primaryCard.subtitle}
        trendDirection="up"
        trendValue={currentMode.primaryCard.trendValue}
        trendPeriod={currentMode.primaryCard.trendPeriod}
      />

      <KPICard
        label={currentMode.comparisonCard.label}
        value={currentMode.comparisonCard.value}
        subtitle={currentMode.comparisonCard.subtitle}
        trendDirection="up"
        trendValue={currentMode.comparisonCard.trendValue}
        trendPeriod={currentMode.comparisonCard.trendPeriod}
      />

      {secondaryUtilityCards.map((utility) => (
        <div
          key={utility.utilityType}
          ref={(node) => {
            utilitySectionRefs.current[utility.utilityType as "water" | "gas"] = node;
          }}
        >
          <Card className="p-card-pad bg-surface-raised border-surface-border">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getUtilityIcon(utility.utilityType)}</div>
              <div className="min-w-0 flex-1">
                <p className="text-micro text-text-token-disabled">{utility.sectionTitle}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-subhead text-text-token-primary">{utility.label}</p>
                  <Badge className={`${getUtilityStatusClass(utility.riskLevel)} text-[0.6rem] px-1.5 py-0`}>
                    {utility.riskLevel}
                  </Badge>
                </div>
                <p className="text-small text-text-token-secondary mt-2">{getUtilityContextText(utility)}</p>
                <p className="text-small text-text-token-secondary mt-0.5">{utility.trend}</p>
                <p className="text-small text-text-token-primary mt-1">{utility.interpretation}</p>
                <p className="text-small text-text-token-disabled mt-0.5">{utility.costImpact}</p>
                {utility.actionLabel && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    onClick={() => handleUtilityAction({
                      actionType: utility.actionType,
                      supportAction: utility.supportAction,
                    })}
                  >
                    {utility.actionLabel}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      ))}

      {/* Insight */}
      <InsightCard
        title="AI Usage Insight"
        narratives={currentMode.insights}
        regenerateLabel="Re-analyse Usage"
        actionsLabel="RECOMMENDED ACTIONS"
        suggestedActions={[
          { label: "Optimise Night Usage", onClick: handleOptimiseNightUsage },
          { label: "Schedule Smart Inspection", onClick: handleScheduleInspection },
          { label: "Simulate Savings", onClick: handleSimulateSavings },
        ]}
      />

      <Dialog open={optimiseModalOpen} onOpenChange={setOptimiseModalOpen}>
        <DialogContent className="bg-surface-raised border-surface-border">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Optimise Night Usage</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Recommended adjustment for {selectedUnit.displayName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">DETECTED ISSUE</p>
              <p className="mt-1 text-body text-text-token-primary">Night usage is staying elevated between 01:00 and 04:00.</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">SUGGESTED FIX</p>
              <p className="mt-1 text-body text-text-token-primary">Move geyser heating to an early-evening window and reduce overnight reheating.</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">ESTIMATED SAVING</p>
              <p className="mt-1 text-subhead text-text-token-primary">R {optimisationSaving} / month</p>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={handleApplyOptimisation}>
              Apply This Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={simulateModalOpen} onOpenChange={setSimulateModalOpen}>
        <DialogContent className="bg-surface-raised border-surface-border">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Simulate Savings</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Estimated impact if night usage is tightened for the next cycle
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">NEW PROJECTED BILL</p>
              <p className="mt-1 text-subhead text-text-token-primary">R {optimisedProjectedSpend}</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">MONTHLY SAVING</p>
              <p className="mt-1 text-subhead text-text-token-primary">R {optimisationSaving}</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-micro text-text-token-disabled">EXTENDED BALANCE DAYS</p>
              <p className="mt-1 text-body text-text-token-primary">About {extendedBalanceDays} days remaining instead of {baseBalanceDays}</p>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={handleKeepSavingsScenario}>
              Keep This Scenario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResidentialUsage;
