import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Zap, Droplets, Flame, ArrowUp, ArrowDown, ArrowRight, AlertTriangle, type LucideIcon } from "lucide-react";

type UtilityType = "electricity" | "water" | "gas";
type TrendDir = "up" | "down" | "flat";

const utilityConfig: Record<UtilityType, { icon: LucideIcon; label: string; defaultUnit: string }> = {
  electricity: { icon: Zap, label: "Electricity", defaultUnit: "kWh" },
  water: { icon: Droplets, label: "Water", defaultUnit: "kL" },
  gas: { icon: Flame, label: "Gas", defaultUnit: "GJ" },
};

const trendIcons: Record<TrendDir, LucideIcon> = { up: ArrowUp, down: ArrowDown, flat: ArrowRight };

interface UtilityMeterProps {
  type: UtilityType;
  value?: string;
  unit?: string;
  cost?: string;
  period?: string;
  trendDirection?: TrendDir;
  trendValue?: string;
  trendPeriod?: string;
  alertText?: string;
  connected?: boolean;
  className?: string;
}

const UtilityMeter = ({
  type,
  value,
  unit,
  cost,
  period = "Current billing cycle",
  trendDirection = "flat",
  trendValue,
  trendPeriod = "previous billing cycle",
  alertText,
  connected = true,
  className,
}: UtilityMeterProps) => {
  const config = utilityConfig[type];
  const TrendIcon = trendIcons[trendDirection];
  const trendColor = trendDirection === "up" ? "text-status-warning" : trendDirection === "down" ? "text-status-success" : "text-text-token-secondary";

  return (
    <Card className={cn("p-card-pad bg-surface-raised border-surface-border", className)}>
      <div className="flex items-center gap-2 mb-3">
        <config.icon className="w-4 h-4 text-accent-energy" />
        <span className="text-micro text-text-token-secondary">{config.label.toUpperCase()}</span>
      </div>

      {connected ? (
        <>
          <p className="text-display tabular-nums">{value} <span className="text-small text-text-token-secondary">{unit || config.defaultUnit}</span></p>
          <p className="text-small text-text-token-secondary mt-1">R{cost} · {period}</p>
          {trendValue && (
            <p className={cn("text-small mt-2 flex items-center gap-1", trendColor)}>
              <TrendIcon className="w-3 h-3" />
              {trendValue} vs {trendPeriod}
            </p>
          )}
          {alertText && (
            <p className="text-small mt-2 flex items-center gap-1 text-status-warning">
              <AlertTriangle className="w-3 h-3" />
              {alertText}
            </p>
          )}
        </>
      ) : (
        <div className="py-4">
          <p className="text-body text-text-token-disabled">No meter connected</p>
          <p className="text-small text-text-token-disabled mt-1">Contact PEC to set up {config.label.toLowerCase()} metering</p>
        </div>
      )}
    </Card>
  );
};

export default UtilityMeter;
