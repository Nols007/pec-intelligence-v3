import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle,
  Droplets,
  Flame,
  ShieldCheck,
  Signal,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSelectedUnit, type ResidentialSelectedUnit } from "@/lib/residential/selectedUnit";

type Meter = ResidentialSelectedUnit["meters"][number];
type UtilityIntelligence = ResidentialSelectedUnit["usage"]["utilityIntelligence"][number];
type UtilityType = UtilityIntelligence["utilityType"];
type MeterStateLabel = "Stable" | "Elevated" | "Issue" | "Leak Risk" | "Not connected";
type InventoryCardDetails = {
  status: MeterStateLabel;
  meterLabel: string;
  lines: string[];
};
type ConfidenceTone = "high" | "medium" | "issue" | "neutral";
type ConfidenceRow = {
  label: string;
  detail: string;
  tone: ConfidenceTone;
  widthClassName: string;
};

const sectionLabelClassName = "text-[0.7rem] uppercase tracking-[0.18em] text-white/45";
const bodyTextClassName = "text-sm text-white/70";

const formatWholeNumber = (value: number) =>
  Number.isInteger(value) ? value.toString() : value.toFixed(1);

const formatRand = (amount: number) => `R ${Math.round(amount).toLocaleString("en-ZA")}`;

const parseLastReadHours = (lastRead: string) => {
  if (!lastRead) return 0;
  if (lastRead.toLowerCase().includes("yesterday")) return 24;
  if (lastRead.toLowerCase().includes("minute")) return 1;
  const match = lastRead.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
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

const getStatusBadgeClass = (status: MeterStateLabel) => {
  if (status === "Issue" || status === "Leak Risk") {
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

const getConfidenceToneClass = (tone: ConfidenceTone) => {
  if (tone === "issue") return "bg-status-critical/70";
  if (tone === "medium") return "bg-status-warning/70";
  if (tone === "neutral") return "bg-white/15";
  return "bg-status-success/70";
};

const InventoryCard = ({
  utilityType,
  title,
  status,
  meterLabel,
  lines,
}: {
  utilityType: UtilityType;
  title: string;
  status: MeterStateLabel;
  meterLabel: string;
  lines: string[];
}) => (
  <Card className="border-surface-border bg-surface-raised p-card-pad">
    <div className="flex items-start gap-3">
      <div className="mt-0.5">{getUtilityIcon(utilityType)}</div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <p className={`text-base font-medium ${getUtilityAccentClass(utilityType)}`}>{title}</p>
          <Badge className={`${getStatusBadgeClass(status)} text-[0.6rem] px-1.5 py-0`}>
            {status}
          </Badge>
        </div>
        <p className={bodyTextClassName}>{meterLabel}</p>
        {lines.map((line) => (
          <p key={line} className={bodyTextClassName}>{line}</p>
        ))}
      </div>
    </div>
  </Card>
);

const IntelligenceCard = ({
  utilityType,
  title,
  lines,
}: {
  utilityType: UtilityType;
  title: string;
  lines: string[];
}) => (
  <Card className="border-surface-border bg-surface-raised p-card-pad">
    <div className="flex items-start gap-3">
      <div className="mt-0.5">{getUtilityIcon(utilityType)}</div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className={`text-base font-medium ${getUtilityAccentClass(utilityType)}`}>{title}</p>
        {lines.map((line) => (
          <p key={line} className={bodyTextClassName}>{line}</p>
        ))}
      </div>
    </div>
  </Card>
);

const ResidentialMeters = () => {
  const selectedUnit = useSelectedUnit();
  const navigate = useNavigate();
  const confidenceRef = useRef<HTMLDivElement | null>(null);

  const metersByType = Object.fromEntries(
    selectedUnit.meters.map((meter) => [meter.utilityType, meter]),
  ) as Record<UtilityType, Meter>;
  const utilitiesByType = Object.fromEntries(
    selectedUnit.usage.utilityIntelligence.map((utility) => [utility.utilityType, utility]),
  ) as Record<UtilityType, UtilityIntelligence>;

  const electricityMeter = metersByType.electricity;
  const waterMeter = metersByType.water;
  const gasMeter = metersByType.gas;
  const electricityUtility = utilitiesByType.electricity;
  const waterUtility = utilitiesByType.water;
  const gasUtility = utilitiesByType.gas;
  const waterUsage = selectedUnit.home.utilityKpis.water.usageThisMonth;
  const waterEstimatedCost =
    selectedUnit.home.utilityKpis.water.usageThisMonth * selectedUnit.home.utilityKpis.water.ratePerUnit;
  const gasUsage = selectedUnit.home.utilityKpis.gas.usageThisMonth;
  const gasEstimatedCost =
    selectedUnit.home.utilityKpis.gas.usageThisMonth * selectedUnit.home.utilityKpis.gas.ratePerUnit;
  const gasConnected = gasMeter.status !== "not-installed" && gasUsage > 0;
  const activeMeterHours = selectedUnit.meters
    .filter((meter) => meter.status === "active")
    .map((meter) => parseLastReadHours(meter.lastRead));
  const latestActiveWindow = activeMeterHours.length > 0 ? Math.max(...activeMeterHours) : 0;

  const electricityStatus: MeterStateLabel =
    electricityMeter.status === "offline"
      ? "Issue"
      : electricityMeter.stale
        ? "Elevated"
        : "Stable";

  const waterStatus: MeterStateLabel =
    waterUtility.riskLevel === "Leak Risk"
      ? "Leak Risk"
      : waterMeter.status === "offline"
        ? "Issue"
        : "Stable";

  const gasStatus: MeterStateLabel =
    gasMeter.status === "not-installed"
      ? "Not connected"
      : gasMeter.status === "offline"
        ? "Issue"
        : "Stable";

  const overviewSentence =
    waterMeter.status === "offline"
      ? "Water meter signal is inconsistent and may need attention."
      : electricityMeter.stale
        ? "Electricity meter reads show minor gaps and should be watched."
        : "All primary meters are reporting normally.";

  const overviewLines = [
    waterMeter.status === "offline"
      ? `Last successful electricity${gasConnected ? " and gas" : ""} reads are current; water was last confirmed ${waterMeter.lastRead.toLowerCase()}.`
      : `Last successful readings were received within the last ${latestActiveWindow} hours across active meters.`,
    waterMeter.status === "offline"
      ? "Read confidence is moderate while the water signal is being checked."
      : electricityMeter.stale
        ? "Read confidence remains good, with only minor timing gaps on electricity."
        : "Read confidence is high based on continuous reads across active meters.",
    waterUtility.riskLevel === "Leak Risk"
      ? "Flagged issue: recent water reads support a sustained overnight flow pattern."
      : electricityMeter.stale
        ? "Flagged issue: minor electricity read gaps are visible in recent intervals."
        : "",
  ].filter(Boolean);

  const electricityInventory: InventoryCardDetails = {
    status: electricityStatus,
    meterLabel: `Smart meter connected • ${electricityMeter.meterId}${electricityMeter.stsVersion ? ` • ${electricityMeter.stsVersion}` : ""}`,
    lines: [
      `Last read ${electricityMeter.lastRead.toLowerCase()}`,
      electricityMeter.status === "offline" ? "Partial estimation" : "Actual reads active",
      electricityMeter.stale ? "Minor gaps detected" : electricityMeter.status === "offline" ? "Signal inconsistent" : "Signal stable",
    ],
  };

  const waterInventory: InventoryCardDetails = {
    status: waterStatus,
    meterLabel:
      waterMeter.status === "offline"
        ? `Water meter signal inconsistent • ${waterMeter.meterId}`
        : `Water meter connected • ${waterMeter.meterId}`,
    lines:
      waterUtility.riskLevel === "Leak Risk"
        ? [
            `${formatWholeNumber(waterUsage)} kL tracked this cycle`,
            "Continuous low-level flow detected overnight",
            waterMeter.status === "offline"
              ? "Recent reads support the signal, but clarity needs follow-up"
              : "Signal clarity supports the overnight anomaly",
          ]
        : [
            `${formatWholeNumber(waterUsage)} kL tracked this cycle`,
            "Continuous read intervals confirmed",
            waterMeter.status === "offline" ? "Signal needs attention" : "Signal stable",
          ],
  };

  const gasInventory: InventoryCardDetails = gasStatus === "Not connected"
    ? {
        status: "Not connected",
        meterLabel: "No active gas meter for this home",
        lines: [
          "No cost exposure from gas",
          "No gas-related signal is present",
        ],
      }
    : {
        status: gasStatus,
        meterLabel: `Gas meter connected • ${gasMeter.meterId}`,
        lines: [
          `${formatWholeNumber(gasUsage)} m³ tracked this cycle • ${formatRand(gasEstimatedCost)} cost so far`,
          "Read intervals are consistent",
          gasMeter.status === "offline" ? "Signal needs attention" : "No abnormal signal detected",
        ],
      };

  const electricityIntelligenceLines =
    electricityMeter.status === "offline"
      ? [
          "Electricity reads are interrupted and need follow-up.",
          "Recent usage data may include estimated intervals.",
          "Read continuity should be restored before relying on fine-grain trends.",
        ]
      : electricityMeter.stale
        ? [
            "Interval reads are mostly consistent across the billing cycle.",
            "Minor timing gaps are visible in recent reads.",
            "Usage data remains reliable, but timing continuity should be checked.",
          ]
        : [
            "Interval reads are consistent across the billing cycle.",
            "No missing or delayed reads detected.",
            "Usage data is fully supported by actual meter readings.",
          ];

  const waterIntelligenceLines =
    waterUtility.riskLevel === "Leak Risk"
      ? [
          "Recent water reads support a continuous overnight flow pattern.",
          "The pattern indicates sustained low-level consumption.",
          waterMeter.status === "offline"
            ? "Signal continuity should still be checked because the latest meter link is inconsistent."
            : "The leak signal is supported by stable interval reads.",
        ]
      : [
          "Water readings align with expected household intervals.",
          "No extended gaps or silent periods detected.",
          "Meter confidence remains strong for this billing cycle.",
        ];

  const gasIntelligenceLines = gasConnected
    ? [
        "Gas meter readings are stable and consistent.",
        "Read intervals support normal cooking and hot-water demand.",
        "No abnormal gas signal or timing gap is detected.",
      ]
    : [
        "No gas meter data is present for this home.",
        "No gas-related metering risk applies.",
        "Gas is excluded from active monitoring for this billing cycle.",
      ];

  const confidenceRows: ConfidenceRow[] = [
    {
      label: "Electricity",
      detail:
        electricityMeter.status === "offline"
          ? "Low confidence (signal interrupted)"
          : electricityMeter.stale
            ? "Medium confidence (minor timing gaps)"
            : "High confidence (continuous reads)",
      tone:
        electricityMeter.status === "offline"
          ? "issue"
          : electricityMeter.stale
            ? "medium"
            : "high",
      widthClassName:
        electricityMeter.status === "offline"
          ? "w-[30%]"
          : electricityMeter.stale
            ? "w-[65%]"
            : "w-[92%]",
    },
    {
      label: "Water",
      detail:
        waterUtility.riskLevel === "Leak Risk"
          ? waterMeter.status === "offline"
            ? "Leak-supported signal (verification recommended)"
            : "Leak-supported signal"
          : waterMeter.status === "offline"
            ? "Medium confidence (signal needs attention)"
            : "High confidence (continuous reads)",
      tone:
        waterUtility.riskLevel === "Leak Risk"
          ? "medium"
          : waterMeter.status === "offline"
            ? "issue"
            : "high",
      widthClassName:
        waterUtility.riskLevel === "Leak Risk"
          ? "w-[72%]"
          : waterMeter.status === "offline"
            ? "w-[38%]"
            : "w-[90%]",
    },
    {
      label: "Gas",
      detail: gasConnected ? "Stable confidence" : "Not applicable",
      tone: gasConnected ? "high" : "neutral",
      widthClassName: gasConnected ? "w-[86%]" : "w-[24%]",
    },
  ];

  const handleReportMeterIssue = () => {
    const issueDescription =
      waterMeter.status === "offline"
        ? `Meter follow-up requested for ${selectedUnit.unitLabel}. Water meter signal is inconsistent and was last confirmed ${waterMeter.lastRead.toLowerCase()}.`
        : electricityMeter.stale
          ? `Meter follow-up requested for ${selectedUnit.unitLabel}. Electricity reads show minor timing gaps and should be reviewed.`
          : `Meter review requested for ${selectedUnit.unitLabel}. Please confirm general meter health and read continuity.`;

    navigate("/residential/support", {
      state: {
        openNewQuery: true,
        category: "Meter",
        description: issueDescription,
        unitContext: selectedUnit.unitLabel,
      },
    });
  };

  const handleConfirmMeterAccess = () => {
    toast.success("Meter access confirmed for this home");
  };

  const handleReviewDataQuality = () => {
    confidenceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast.success("Reading confidence highlighted below");
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-8">
      <div className="w-full space-y-2">
        <h1 className="text-heading">Meters</h1>
        <p className="text-micro text-text-token-disabled">
          Meter health, read confidence, and signal quality for this home.
        </p>
      </div>

      <div className="mt-6 w-full">
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              {waterMeter.status === "offline" || electricityMeter.stale ? (
                <AlertTriangle className="h-5 w-5 text-status-warning" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-status-success" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-base font-medium text-text-token-primary">Meter Status Overview</p>
              <p className={bodyTextClassName}>{overviewSentence}</p>
              {overviewLines.map((line) => (
                <p key={line} className={bodyTextClassName}>{line}</p>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>METER INVENTORY</p>
        <div className="space-y-3">
          <InventoryCard
            utilityType="electricity"
            title="Electricity Meter"
            status={electricityInventory.status}
            meterLabel={electricityInventory.meterLabel}
            lines={electricityInventory.lines}
          />
          <InventoryCard
            utilityType="water"
            title="Water Meter"
            status={waterInventory.status}
            meterLabel={waterInventory.meterLabel}
            lines={waterInventory.lines}
          />
          <InventoryCard
            utilityType="gas"
            title="Gas Meter"
            status={gasInventory.status}
            meterLabel={gasInventory.meterLabel}
            lines={gasInventory.lines}
          />
        </div>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>METER INTELLIGENCE</p>
        <div className="space-y-3">
          <IntelligenceCard
            utilityType="electricity"
            title="Electricity Meter Intelligence"
            lines={electricityIntelligenceLines}
          />
          <IntelligenceCard
            utilityType="water"
            title="Water Meter Intelligence"
            lines={waterIntelligenceLines}
          />
          <IntelligenceCard
            utilityType="gas"
            title="Gas Meter Intelligence"
            lines={gasIntelligenceLines}
          />
        </div>
      </div>

      <div className="mt-6 w-full" ref={confidenceRef}>
        <Card className="border-surface-border bg-surface-raised p-card-pad">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Signal className="h-4 w-4 text-accent-brand" />
              <p className="text-base font-medium text-text-token-primary">Reading Confidence</p>
            </div>
            <div className="space-y-4">
              {confidenceRows.map((row) => (
                <div key={row.label} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-white/70">{row.label}</p>
                    <p className="text-xs text-white/40">{row.detail}</p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-base">
                    <div className={`h-full rounded-full ${getConfidenceToneClass(row.tone)} ${row.widthClassName}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 w-full space-y-4">
        <p className={sectionLabelClassName}>ACTIONS</p>
        <div className="flex flex-col gap-2">
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleReportMeterIssue}>
            Report Meter Issue
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleConfirmMeterAccess}>
            Confirm Meter Access
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleReviewDataQuality}>
            Review Data Quality
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResidentialMeters;
