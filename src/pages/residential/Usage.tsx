import { useEffect, useRef, useState, type RefObject } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Droplets, Flame, TrendingUp, Zap } from "lucide-react";
import { toast } from "sonner";
import ResidentialInsightTimeline from "@/components/ResidentialInsightTimeline";
import ResidentialNarrativeSummary from "@/components/ResidentialNarrativeSummary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getResidentialCrossPageIntelligence } from "@/lib/residential/intelligence";
import { useSelectedUnit, type ResidentialSelectedUnit } from "@/lib/residential/selectedUnit";

type UtilityIntelligence = ResidentialSelectedUnit["usage"]["utilityIntelligence"][number];
type UtilityType = UtilityIntelligence["utilityType"];
type UsageNavigationState = {
  focusUtility?: UtilityType;
};
type ChartPoint = {
  day: number;
  kWh: number;
  cost: number;
};

const BILLING_CYCLE_LABEL = "Billing cycle: 1 Mar - 31 Mar (18 days so far)";
const sectionLabelClassName = "text-[0.7rem] uppercase tracking-[0.18em] text-white/45";
const bodyTextClassName = "text-sm text-white/70";

const formatWholeNumber = (value: number) =>
  Number.isInteger(value) ? value.toString() : value.toFixed(1);

const formatRand = (amount: number) => `R ${Math.round(amount).toLocaleString("en-ZA")}`;

const extractRandAmount = (value: string) => {
  const match = value.match(/R\s*([\d.]+)/i);
  return match ? Math.round(Number(match[1])) : 0;
};

const formatPercentDelta = (current: number, previous: number) => {
  if (previous <= 0) {
    return current > 0 ? "New usage vs previous billing cycle" : "No change vs previous billing cycle";
  }

  const delta = ((current - previous) / previous) * 100;

  if (Math.round(delta) === 0) {
    return "No change vs previous billing cycle";
  }

  return `${delta > 0 ? "+" : "-"}${Math.abs(Math.round(delta))}% vs previous billing cycle`;
};

const formatNeutralChange = (current: number, previous: number) => {
  if (previous <= 0) {
    return current > 0 ? "New vs previous billing cycle" : "No change vs previous billing cycle";
  }

  const delta = ((current - previous) / previous) * 100;

  if (Math.round(delta) === 0) {
    return "No change vs previous billing cycle";
  }

  return `${delta > 0 ? "+" : "-"}${Math.abs(Math.round(delta))}% vs previous billing cycle`;
};

const getUtilityAccentClass = (utilityType: UtilityType) => {
  if (utilityType === "electricity") return "text-amber-400";
  if (utilityType === "water") return "text-sky-400";
  return "text-slate-300";
};

const getUtilityIcon = (utilityType: UtilityType) => {
  if (utilityType === "electricity") {
    return <Zap className={`h-4 w-4 ${getUtilityAccentClass(utilityType)}`} />;
  }

  return utilityType === "water"
    ? <Droplets className={`h-4 w-4 ${getUtilityAccentClass(utilityType)}`} />
    : <Flame className={`h-4 w-4 ${getUtilityAccentClass(utilityType)}`} />;
};

const getUtilityStatusLabel = (utility: UtilityIntelligence) => {
  if (utility.utilityType === "gas" && utility.riskLevel === "Neutral") {
    return "Not connected";
  }

  if (utility.utilityType === "electricity" && utility.riskLevel === "Risk") {
    return "Elevated";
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

const getElectricityHeroTrend = (utility: UtilityIntelligence) => {
  if (utility.trend.toLowerCase().includes("overnight")) {
    return "Driven by repeated overnight usage spikes";
  }

  if (utility.trend.toLowerCase().includes("after-hours")) {
    return "Driven by repeated overnight usage spikes";
  }

  return "Driven by repeated overnight usage spikes";
};

const getElectricityHeroImpact = (utility: UtilityIntelligence) => {
  const amount = extractRandAmount(utility.costImpact);

  return amount > 0
    ? `Increasing spend by approximately R${amount} this billing cycle`
    : utility.costImpact;
};

const getCauseTitle = (utility: UtilityIntelligence) => {
  if (utility.trend.toLowerCase().includes("overnight")) {
    return "Overnight usage spikes are lifting daily consumption";
  }

  if (utility.trend.toLowerCase().includes("after-hours")) {
    return "After-hours usage is keeping daily consumption elevated";
  }

  return utility.trend;
};

const getCauseDetail = (utility: UtilityIntelligence) => {
  if (utility.interpretation.toLowerCase().includes("geyser")) {
    return "A timed load may be running longer than expected overnight.";
  }

  return "Background loads or appliances may be running longer than expected.";
};

const UsageTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: ChartPoint }>;
  label?: number;
}) => {
  if (!active || !payload?.length || label === undefined) return null;

  return (
    <div className="rounded-lg border border-surface-border bg-surface-overlay px-3 py-2 text-sm">
      <p className="text-text-token-primary font-medium">Day {label}</p>
      <p className="text-text-token-secondary">{payload[0].value} kWh</p>
      <p className="text-text-token-secondary">{formatRand(payload[0].payload.cost)}</p>
    </div>
  );
};

const PeakUsageCallout = ({
  viewBox,
}: {
  viewBox?: {
    x?: number;
    y?: number;
  };
}) => {
  const x = viewBox?.x ?? 0;
  const y = viewBox?.y ?? 0;
  const boxWidth = 112;
  const boxHeight = 24;
  const boxX = x - boxWidth / 2;
  const boxY = Math.max(8, y - 48);
  const leaderEndY = y - 8;

  return (
    <g>
      <line
        x1={x}
        y1={leaderEndY}
        x2={x}
        y2={boxY + boxHeight}
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1"
      />
      <rect
        x={boxX}
        y={boxY}
        width={boxWidth}
        height={boxHeight}
        rx={12}
        fill="rgba(15,23,42,0.94)"
        stroke="rgba(255,255,255,0.1)"
      />
      <text
        x={x}
        y={boxY + 15}
        textAnchor="middle"
        fill="rgba(255,255,255,0.82)"
        fontSize="10"
      >
        Peak night usage
      </text>
    </g>
  );
};

const ResidentialUsage = () => {
  const selectedUnit = useSelectedUnit();
  const location = useLocation();
  const navigate = useNavigate();
  const sharedIntelligence = getResidentialCrossPageIntelligence(selectedUnit.id);
  const [optimiseModalOpen, setOptimiseModalOpen] = useState(false);
  const [simulateModalOpen, setSimulateModalOpen] = useState(false);
  const electricityRef = useRef<HTMLDivElement | null>(null);
  const waterRef = useRef<HTMLDivElement | null>(null);
  const gasRef = useRef<HTMLDivElement | null>(null);
  const navigationState = (location.state ?? null) as UsageNavigationState | null;

  const utilities = selectedUnit.usage.utilityIntelligence;
  const electricityUtility = utilities.find((utility) => utility.utilityType === "electricity") ?? utilities[0];
  const waterUtility = utilities.find((utility) => utility.utilityType === "water") ?? utilities[0];
  const gasUtility = utilities.find((utility) => utility.utilityType === "gas") ?? utilities[0];
  const utilityKpis = selectedUnit.home.utilityKpis;
  const utilitySectionRefs: Record<UtilityType, RefObject<HTMLDivElement | null>> = {
    electricity: electricityRef,
    water: waterRef,
    gas: gasRef,
  };

  useEffect(() => {
    const focusUtility = navigationState?.focusUtility;

    if (!focusUtility) return;

    const sectionRef = utilitySectionRefs[focusUtility];

    if (!sectionRef?.current) return;

    window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [navigationState?.focusUtility]);

  const chartData = selectedUnit.usage.dailyData;
  const baselineValues = [...chartData]
    .map((point) => point.kWh)
    .sort((a, b) => a - b)
    .slice(0, Math.max(1, Math.ceil(chartData.length * 0.7)));
  const baseline =
    baselineValues.reduce((sum, value) => sum + value, 0) / baselineValues.length;
  const expectedRangeMin = Math.max(0, Number((baseline - 0.8).toFixed(1)));
  const expectedRangeMax = Number((baseline + 0.8).toFixed(1));
  const midCycleSpike =
    [...chartData]
      .filter((point) => point.day >= 14 && point.day <= 16)
      .sort((a, b) => b.kWh - a.kWh)[0] ??
    [...chartData].sort((a, b) => b.kWh - a.kWh)[0];
  const maxChartValue = Math.max(...chartData.map((point) => point.kWh));
  const electricityOverrun = extractRandAmount(electricityUtility.costImpact);
  const gasEstimatedCost = utilityKpis.gas.usageThisMonth * utilityKpis.gas.ratePerUnit;
  const waterEstimatedCost = utilityKpis.water.usageThisMonth * utilityKpis.water.ratePerUnit;
  const waterUsageDelta = formatNeutralChange(
    utilityKpis.water.usageThisMonth,
    utilityKpis.water.previousMonthUsage,
  );
  const gasUsageDelta = formatNeutralChange(
    utilityKpis.gas.usageThisMonth,
    utilityKpis.gas.previousMonthUsage,
  );
  const overallStatus =
    electricityUtility.riskLevel === "Elevated" || electricityUtility.riskLevel === "Risk"
      ? "Elevated"
      : "Stable";
  const overallStatusClass =
    overallStatus === "Elevated"
      ? "bg-status-warning/15 text-status-warning border-status-warning/30"
      : "bg-status-success/15 text-status-success border-status-success/30";

  const snapshotCards = [
    {
      key: "electricity",
      icon: getUtilityIcon("electricity"),
      title: "Electricity",
      value: `${selectedUnit.home.monthToDateKwh} kWh`,
      detail: `+${selectedUnit.home.usageTrendValue} vs previous billing cycle`,
      supporting: selectedUnit.home.monthToDateSpend.replace(" spend for current billing cycle", " current cycle spend"),
      badgeClassName: getUtilityStatusClass(electricityUtility),
      badgeLabel: getUtilityStatusLabel(electricityUtility),
    },
    {
      key: "water",
      icon: getUtilityIcon("water"),
      title: "Water",
      value: `${formatWholeNumber(utilityKpis.water.usageThisMonth)} kL used`,
      detail:
        waterUtility.riskLevel === "Stable"
          ? "Stable vs household profile"
          : `${getUtilityStatusLabel(waterUtility)} vs household profile`,
      supporting: `${formatRand(waterEstimatedCost)} estimated cost so far`,
      badgeClassName: getUtilityStatusClass(waterUtility),
      badgeLabel: getUtilityStatusLabel(waterUtility),
    },
    {
      key: "gas",
      icon: getUtilityIcon("gas"),
      title: "Gas",
      value: utilityKpis.gas.usageThisMonth > 0 ? `${formatWholeNumber(utilityKpis.gas.usageThisMonth)} m³ used` : "No active usage",
      detail:
        utilityKpis.gas.usageThisMonth > 0
          ? `${getUtilityStatusLabel(gasUtility)} vs household profile`
          : "No cost exposure",
      supporting:
        utilityKpis.gas.usageThisMonth > 0
          ? `${formatRand(gasEstimatedCost)} estimated cost so far`
          : "No abnormal signal detected",
      badgeClassName: getUtilityStatusClass(gasUtility),
      badgeLabel: getUtilityStatusLabel(gasUtility),
    },
  ];
  const waterHasLeakSignal = waterUtility.riskLevel === "Leak Risk" || waterUtility.riskLevel === "Elevated";
  const gasConnected = utilityKpis.gas.usageThisMonth > 0 && gasUtility.riskLevel !== "Neutral";
  const waterNarrativeLines = waterHasLeakSignal
    ? [
        "Continuous overnight flow is outside expected household behaviour.",
        "Possible leak pattern detected.",
        "Water cost exposure may keep increasing if this continues.",
      ]
    : [
        "Flow pattern is within expected household range.",
        "No continuous overnight flow detected.",
        "No leak signal is active for this billing cycle.",
      ];
  const waterHelperLines = waterHasLeakSignal
    ? [
        "Continuous low-level flow is sitting outside expected household behaviour.",
        "This pattern is consistent with possible leak activity.",
      ]
    : [
        "Water is tracking within expected household flow range.",
        "No continuous overnight flow is showing.",
      ];
  const gasNarrativeLines = gasConnected
    ? [
        "Gas usage is aligned with normal cooking and heating demand.",
        `${formatRand(gasEstimatedCost)} is the current gas cost contribution for this billing cycle.`,
        "No abnormal gas signal is showing.",
      ]
    : [
        "No active gas connection is present for this home.",
        "No gas cost exposure is present this billing cycle.",
        "No gas-related anomaly is showing.",
      ];
  const gasEventRows = gasConnected
    ? [
        { label: "Usage this billing cycle", value: `${formatWholeNumber(utilityKpis.gas.usageThisMonth)} m³` },
        { label: "Cost contribution", value: formatRand(gasEstimatedCost) },
        { label: "Signal state", value: "No abnormal signal detected" },
      ]
    : [
        { label: "Connection", value: "No active gas connection" },
        { label: "Cost exposure", value: "No cost exposure this billing cycle" },
        { label: "Signal state", value: "No gas-related anomaly detected" },
      ];

  const handleOptimiseNightUsage = () => {
    setOptimiseModalOpen(true);
  };

  const handleSimulateSavings = () => {
    setSimulateModalOpen(true);
  };

  const applyNightOptimisation = () => {
    setOptimiseModalOpen(false);
    toast.success("Night usage optimisation prepared");
  };

  const keepSavingsScenario = () => {
    setSimulateModalOpen(false);
    toast.success("Savings scenario prepared");
  };

  const handleViewBillImpact = () => {
    navigate("/residential/bills");
  };

  const handleReanalyseUsage = () => {
    toast.success("Usage intelligence refreshed");
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-8">
      <div className="w-full space-y-2">
        <h1 className="text-heading">Usage Overview</h1>
        <p className="text-micro text-text-token-disabled">{BILLING_CYCLE_LABEL}</p>
      </div>

      <div className="mt-6 w-full" ref={electricityRef}>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getUtilityIcon("electricity")}</div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <p className="text-base font-medium text-text-token-primary">Electricity usage is above normal</p>
                <Badge className={`${overallStatusClass} text-[0.6rem] px-1.5 py-0`}>
                  {overallStatus}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <p className="text-xs text-white/40">SIGNAL</p>
                  <p className={bodyTextClassName}>{selectedUnit.home.monthToDateKwh} kWh used over 18 days</p>
                </div>
                <div className="flex gap-2">
                  <p className="text-xs text-white/40">CAUSE</p>
                  <p className={bodyTextClassName}>{getElectricityHeroTrend(electricityUtility)}</p>
                </div>
                <div className="flex gap-2">
                  <p className="text-xs text-white/40">IMPACT</p>
                  <p className={bodyTextClassName}>{getElectricityHeroImpact(electricityUtility)}</p>
                </div>
              </div>
              <button
                type="button"
                className="text-left text-xs font-medium text-accent-brand/80 transition-colors hover:text-white"
                onClick={handleViewBillImpact}
              >
                Impact on your bill -&gt;
              </button>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>ELECTRICITY PATTERN</p>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <p className="text-base font-medium text-text-token-primary">Daily electricity usage</p>
            </div>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 22, right: 12, left: 0, bottom: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
                  <XAxis
                    dataKey="day"
                    interval={4}
                    stroke="hsl(215 14% 62%)"
                    tick={{ fontSize: 10 }}
                    label={{
                      value: "Day of billing cycle",
                      position: "insideBottom",
                      offset: -8,
                      fill: "hsl(215 14% 62%)",
                      fontSize: 10,
                    }}
                  />
                  <YAxis
                    stroke="hsl(215 14% 62%)"
                    tick={{ fontSize: 10 }}
                    width={34}
                    domain={[0, Math.ceil(maxChartValue + 2)]}
                    label={{
                      value: "kWh per day",
                      angle: -90,
                      position: "insideLeft",
                      fill: "hsl(215 14% 62%)",
                      fontSize: 10,
                    }}
                  />
                  <RechartsTooltip content={<UsageTooltip />} />
                  <ReferenceArea
                    x1={1}
                    x2={30}
                    y1={expectedRangeMin}
                    y2={expectedRangeMax}
                    fill="hsl(215 14% 62%)"
                    fillOpacity={0.05}
                  />
                  <ReferenceLine
                    y={Number(baseline.toFixed(1))}
                    stroke="hsl(215 14% 62%)"
                    strokeDasharray="4 4"
                    strokeOpacity={0.45}
                  />
                  <ReferenceDot
                    x={midCycleSpike.day}
                    y={midCycleSpike.kWh}
                    r={4}
                    fill="hsl(42 96% 56%)"
                    stroke="hsl(42 96% 56%)"
                    label={<PeakUsageCallout />}
                  />
                  <Line
                    type="monotone"
                    dataKey="kWh"
                    stroke="hsl(42 96% 56%)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: "hsl(42 96% 56%)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className={bodyTextClassName}>Night usage is tracking above your normal household pattern</p>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>UTILITY SNAPSHOT</p>
        <div className="space-y-3">
          {snapshotCards.map((card) => (
            <Card
              key={card.key}
              className="border-surface-border bg-surface-raised p-card-pad"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{card.icon}</div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <p className={`text-base font-medium ${getUtilityAccentClass(card.key as UtilityType)}`}>
                      {card.title}
                    </p>
                    <Badge className={`${card.badgeClassName} text-[0.6rem] px-1.5 py-0`}>
                      {card.badgeLabel}
                    </Badge>
                  </div>
                  <p className="text-base font-medium text-text-token-primary">{card.value}</p>
                  <p className={bodyTextClassName}>{card.detail}</p>
                  <p className={bodyTextClassName}>{card.supporting}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-6 w-full space-y-4" ref={waterRef}>
        <p className={sectionLabelClassName}>WATER INTELLIGENCE</p>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getUtilityIcon("water")}</div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <p className={`text-base font-medium ${getUtilityAccentClass("water")}`}>Water</p>
                <Badge className={`${getUtilityStatusClass(waterUtility)} text-[0.6rem] px-1.5 py-0`}>
                  {getUtilityStatusLabel(waterUtility)}
                </Badge>
              </div>
              <p className={bodyTextClassName}>
                {formatWholeNumber(utilityKpis.water.usageThisMonth)} kL used · {formatRand(waterEstimatedCost)} cost so far
              </p>
              {waterNarrativeLines.map((line) => (
                <p key={line} className={bodyTextClassName}>{line}</p>
              ))}
            </div>
          </div>
        </Card>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-sky-400" />
                <p className="text-base font-medium text-text-token-primary">Water flow pattern</p>
              </div>
              <p className="text-xs text-white/40">{waterUsageDelta}</p>
            </div>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/40">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400/80" />
                  <span>Actual flow</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-white/10 bg-white/25" />
                  <span>Expected range</span>
                </div>
                {waterHasLeakSignal && (
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                    <span>Anomaly zone</span>
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-surface-border bg-surface-base p-3">
                <div className="grid grid-cols-[56px_1fr] gap-3">
                  <div className="flex h-28 flex-col justify-between py-1 text-[10px] text-white/35">
                    <span>Higher flow</span>
                    <span>Expected</span>
                    <span>Lower flow</span>
                  </div>
                  <div className="space-y-2">
                    <div className="h-28 overflow-hidden rounded-lg">
                      <svg viewBox="0 0 320 112" className="h-full w-full">
                        <rect x="12" y="38" width="296" height="24" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" />
                        <line x1="12" y1="50" x2="308" y2="50" stroke="rgba(255,255,255,0.38)" strokeDasharray="4 4" />
                        {waterHasLeakSignal && (
                          <>
                            <rect
                              x="194"
                              y="20"
                              width="102"
                              height="52"
                              rx="14"
                              fill="rgba(239,68,68,0.14)"
                              stroke="rgba(248,113,113,0.35)"
                              strokeDasharray="4 4"
                            />
                            <line
                              x1="246"
                              y1="22"
                              x2="246"
                              y2="14"
                              stroke="rgba(248,113,113,0.5)"
                              strokeWidth="1"
                            />
                            <g transform="translate(206 0)">
                              <rect width="80" height="16" rx="8" fill="rgba(127,29,29,0.88)" />
                              <text x="40" y="11" fill="rgba(254,226,226,0.95)" fontSize="9" textAnchor="middle">
                                Anomaly zone
                              </text>
                            </g>
                          </>
                        )}
                        <path
                          d={
                            waterHasLeakSignal
                              ? "M16 54 C44 52, 68 52, 92 51 S134 50, 164 49 S210 45, 236 39 S278 34, 304 34"
                              : "M16 50 C40 49, 68 51, 92 50 S134 48, 164 49 S214 51, 244 50 S286 49, 304 50"
                          }
                          fill="none"
                          stroke="rgba(56,189,248,0.95)"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-white/35">
                      <span>Day 1</span>
                      <span>Days in billing cycle</span>
                      <span>Day 30</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-1">
              {waterHelperLines.map((line) => (
                <p key={line} className={bodyTextClassName}>{line}</p>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4" ref={gasRef}>
        <p className={sectionLabelClassName}>GAS INTELLIGENCE</p>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getUtilityIcon("gas")}</div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <p className={`text-base font-medium ${getUtilityAccentClass("gas")}`}>Gas</p>
                <Badge className={`${getUtilityStatusClass(gasUtility)} text-[0.6rem] px-1.5 py-0`}>
                  {getUtilityStatusLabel(gasUtility)}
                </Badge>
              </div>
              {gasNarrativeLines.map((line) => (
                <p key={line} className={bodyTextClassName}>{line}</p>
              ))}
            </div>
          </div>
        </Card>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-slate-300" />
                <p className="text-base font-medium text-text-token-primary">Gas event view</p>
              </div>
              <p className="text-xs text-white/40">{gasUsageDelta}</p>
            </div>
            <div className="space-y-3">
              {gasEventRows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-surface-border bg-surface-base px-3 py-2.5"
                >
                  <p className="min-w-0 text-xs text-white/40">{row.label}</p>
                  <p className="min-w-0 text-right text-sm text-white/70">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>PRIMARY USAGE DRIVER</p>
        <Card className="border-surface-border bg-surface-raised p-card-pad scroll-mt-20">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getUtilityIcon("electricity")}</div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className={`text-base font-medium ${getUtilityAccentClass("electricity")}`}>Electricity</p>
              <p className={bodyTextClassName}>{getCauseTitle(electricityUtility)}</p>
              <p className={bodyTextClassName}>{getCauseDetail(electricityUtility)}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full">
        <ResidentialNarrativeSummary
          title="AI Usage Insight"
          narrative={sharedIntelligence.narratives.usage}
          actionLabel="Re-analyse Usage"
          onAction={handleReanalyseUsage}
        />
      </div>

      <div className="mt-6 w-full">
        <ResidentialInsightTimeline
          title="Platform Timeline"
          events={sharedIntelligence.events}
        />
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>ACTIONS</p>
        <div className="flex flex-col gap-2">
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleOptimiseNightUsage}>
            Optimise Night Usage
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleSimulateSavings}>
            Simulate Savings
          </Button>
        </div>
      </div>

      <Dialog open={optimiseModalOpen} onOpenChange={setOptimiseModalOpen}>
        <DialogContent className="border-surface-border bg-surface-raised">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Optimise Night Usage</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Focus on the overnight load that is lifting spend for {selectedUnit.unitLabel}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-xs text-white/40">CURRENT ISSUE</p>
              <p className="mt-1 text-sm text-white/70">Overnight usage spikes</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-xs text-white/40">LIKELY CAUSE</p>
              <p className="mt-1 text-sm text-white/70">Background loads or appliances running longer</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-xs text-white/40">EXPECTED BENEFIT</p>
              <p className="mt-1 text-sm text-white/70">Reduce ±{formatRand(electricityOverrun).replace("R ", "R")} this billing cycle</p>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={applyNightOptimisation}>
              Apply Optimisation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={simulateModalOpen} onOpenChange={setSimulateModalOpen}>
        <DialogContent className="border-surface-border bg-surface-raised">
          <DialogHeader>
            <DialogTitle className="text-heading text-text-token-primary">Simulate Savings</DialogTitle>
            <DialogDescription className="text-small text-text-token-secondary">
              Estimate the impact of reducing the overnight electricity signal.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-xs text-white/40">CURRENT VARIANCE</p>
              <p className="mt-1 text-sm text-white/70">+{formatRand(electricityOverrun).replace("R ", "R")} vs expected cycle</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-base p-4">
              <p className="text-xs text-white/40">POTENTIAL RESULT</p>
              <p className="mt-1 text-sm text-white/70">
                Recover ±{formatRand(electricityOverrun).replace("R ", "R")} if night usage is reduced.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={keepSavingsScenario}>
              Keep This Scenario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResidentialUsage;
