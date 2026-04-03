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
type StructuredRow = {
  label: string;
  value: string;
};
type InventoryCardDetails = {
  status: MeterStateLabel;
  meterLabel: string;
  rows: StructuredRow[];
};
type ConfidenceTone = "high" | "medium" | "issue" | "neutral";
type ConfidenceRow = {
  label: string;
  confidence: string;
  supporting: string;
  tone: ConfidenceTone;
  widthClassName: string;
};

const sectionLabelClassName = "text-[0.7rem] uppercase tracking-[0.18em] text-white/45";
const bodyTextClassName = "text-sm text-white/70";
const rowValueClassName = "text-sm text-text-token-primary";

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
  rows,
}: {
  utilityType: UtilityType;
  title: string;
  status: MeterStateLabel;
  meterLabel: string;
  rows: StructuredRow[];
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
        <div className="space-y-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-start gap-2">
              <p className="text-xs text-white/40 shrink-0">{row.label}</p>
              <p className={rowValueClassName}>{row.value}</p>
            </div>
          ))}
        </div>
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
        <div className="space-y-2">
          {lines.map((line) => (
            <p key={line} className={bodyTextClassName}>{line}</p>
          ))}
        </div>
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

  const overviewRows: StructuredRow[] = [
    {
      label: "Status",
      value:
        waterMeter.status === "offline"
          ? "Water meter signal is inconsistent and may need attention."
          : electricityMeter.stale
            ? "Electricity meter reads show minor gaps and should be watched."
            : "All active meters are reporting normally.",
    },
    {
      label: "Confidence",
      value:
        waterMeter.status === "offline"
          ? "Read confidence is reduced while the water signal is being checked."
          : electricityMeter.stale
            ? "Read confidence remains good across active meters."
            : gasConnected
              ? "High read confidence across active utilities."
              : "High read confidence across electricity and water.",
    },
    {
      label: "Attention",
      value:
        waterUtility.riskLevel === "Leak Risk"
          ? "Water meter reads support a sustained overnight flow pattern."
          : electricityMeter.stale
            ? "Minor electricity read gaps should be reviewed."
            : "No immediate metering issues detected.",
    },
  ];

  const electricityInventory: InventoryCardDetails = {
    status: electricityStatus,
    meterLabel: `Smart meter connected • ${electricityMeter.meterId}${electricityMeter.stsVersion ? ` • ${electricityMeter.stsVersion}` : ""}`,
    rows: [
      { label: "Last read:", value: electricityMeter.lastRead },
      {
        label: "Read type:",
        value: electricityMeter.status === "offline" ? "Partial estimation" : "Actual reads active",
      },
      {
        label: "Signal:",
        value:
          electricityMeter.stale
            ? "Minor gaps detected"
            : electricityMeter.status === "offline"
              ? "Inconsistent"
              : "Stable",
      },
    ],
  };

  const waterInventory: InventoryCardDetails = {
    status: waterStatus,
    meterLabel:
      waterMeter.status === "offline"
        ? `Water meter signal inconsistent • ${waterMeter.meterId}`
        : `Water meter connected • ${waterMeter.meterId}`,
    rows:
      waterUtility.riskLevel === "Leak Risk"
        ? [
            { label: "Usage tracked:", value: `${formatWholeNumber(waterUsage)} kL this cycle` },
            {
              label: "Read type:",
              value: waterMeter.status === "offline" ? "Signal needs review" : "Continuous intervals",
            },
            { label: "Signal:", value: "Continuous low-level flow detected overnight" },
          ]
        : [
            { label: "Usage tracked:", value: `${formatWholeNumber(waterUsage)} kL this cycle` },
            { label: "Read type:", value: "Continuous intervals" },
            { label: "Signal:", value: waterMeter.status === "offline" ? "Needs attention" : "Stable" },
          ],
  };

  const gasInventory: InventoryCardDetails = gasStatus === "Not connected"
    ? {
        status: "Not connected",
        meterLabel: "No active gas connection",
        rows: [
          { label: "Connection:", value: "No active gas connection" },
          { label: "Cost exposure:", value: "None this billing cycle" },
          { label: "Signal:", value: "Not applicable" },
        ],
      }
    : {
        status: gasStatus,
        meterLabel: `Gas meter connected • ${gasMeter.meterId}`,
        rows: [
          { label: "Usage tracked:", value: `${formatWholeNumber(gasUsage)} m³ this cycle` },
          { label: "Read type:", value: "Read intervals are consistent" },
          {
            label: "Signal:",
            value: gasMeter.status === "offline" ? "Needs attention" : "No abnormal signal detected",
          },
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
            "Meter readings are mostly consistent and still support usage data.",
            "Minor interval gaps are visible and should be reviewed.",
          ]
        : [
            "Meter readings are consistent and fully support usage data.",
          ];

  const waterIntelligenceLines =
    waterUtility.riskLevel === "Leak Risk"
      ? [
          "Water reads support a sustained overnight flow pattern.",
          waterMeter.status === "offline"
            ? "Signal continuity should still be checked because the latest water link is inconsistent."
            : "The pattern indicates sustained low-level consumption.",
        ]
      : [
          "Read intervals align with expected household patterns.",
        ];

  const gasIntelligenceLines = gasConnected
    ? [
        "Gas meter readings are stable and consistent.",
      ]
    : [
        "Gas is not active and excluded from monitoring this cycle.",
      ];

  const confidenceRows: ConfidenceRow[] = [
    {
      label: "Electricity",
      confidence:
        electricityMeter.status === "offline"
          ? "Low confidence"
          : electricityMeter.stale
            ? "Medium confidence"
            : "High confidence",
      supporting:
        electricityMeter.status === "offline"
          ? "Signal interruption detected"
          : electricityMeter.stale
            ? "Minor interval gaps detected"
            : "Continuous interval reads confirmed",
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
      confidence:
        waterUtility.riskLevel === "Leak Risk"
          ? waterMeter.status === "offline"
            ? "Medium confidence"
            : "High confidence"
          : waterMeter.status === "offline"
            ? "Medium confidence"
            : "High confidence",
      supporting:
        waterUtility.riskLevel === "Leak Risk"
          ? waterMeter.status === "offline"
            ? "Leak-supported signal needs verification"
            : "Leak-supported interval pattern"
          : waterMeter.status === "offline"
            ? "Signal needs attention"
            : "Consistent read intervals",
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
      confidence: gasConnected ? "High confidence" : "Not applicable",
      supporting: gasConnected ? "Consistent read intervals" : "No active gas meter",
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
          Meter health, read confidence, and signal integrity across this home.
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
              <div className="space-y-3">
                {overviewRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <p className="text-sm font-medium text-text-token-primary">{row.label}</p>
                    <p className={bodyTextClassName}>{row.value}</p>
                  </div>
                ))}
              </div>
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
            rows={electricityInventory.rows}
          />
          <InventoryCard
            utilityType="water"
            title="Water Meter"
            status={waterInventory.status}
            meterLabel={waterInventory.meterLabel}
            rows={waterInventory.rows}
          />
          <InventoryCard
            utilityType="gas"
            title="Gas Meter"
            status={gasInventory.status}
            meterLabel={gasInventory.meterLabel}
            rows={gasInventory.rows}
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
        <p className="mb-3 text-sm text-white/70">
          Meter-backed data confidence is strong across active utilities
        </p>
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
                    <p className="text-sm font-medium text-text-token-primary">{row.confidence}</p>
                  </div>
                  <p className="text-xs text-white/40">{row.supporting}</p>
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
