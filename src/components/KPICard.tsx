import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown, ArrowRight, type LucideIcon } from "lucide-react";

const kpiCardVariants = cva(
  "h-full p-card-pad bg-surface-raised border-surface-border rounded-lg border transition-colors",
  {
    variants: {
      variant: {
        default: "",
        success: "bg-status-success/5",
        warning: "bg-status-warning/5",
        critical: "bg-status-critical/5",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

type TrendDirection = "up" | "down" | "flat";
type TrendTone = "negative" | "warning" | "positive" | "neutral";

interface KPICardProps extends VariantProps<typeof kpiCardVariants> {
  label: string;
  value: string;
  unit?: string;
  subtitle?: string;
  trendDirection: TrendDirection;
  trendValue: string;
  trendPeriod: string;
  trendLabel?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  trendTone?: TrendTone;
  className?: string;
}

const trendConfig: Record<TrendDirection, { Icon: LucideIcon; color: string; symbol: string }> = {
  up: { Icon: ArrowUp, color: "text-status-warning", symbol: "↑" },
  down: { Icon: ArrowDown, color: "text-status-success", symbol: "↓" },
  flat: { Icon: ArrowRight, color: "text-text-token-secondary", symbol: "→" },
};

const trendToneConfig: Record<TrendTone, string> = {
  negative: "text-status-critical",
  warning: "text-status-warning",
  positive: "text-status-success",
  neutral: "text-text-token-secondary",
};

const KPICard = ({
  label,
  value,
  unit,
  subtitle,
  trendDirection,
  trendValue,
  trendPeriod,
  trendLabel,
  icon: IconComponent,
  iconClassName,
  trendTone,
  variant,
  className,
}: KPICardProps) => {
  const trend = trendConfig[trendDirection];
  const trendColor = trendTone ? trendToneConfig[trendTone] : trend.color;
  const isUsageStatusCard = label === "Usage Status";

  return (
    <Card
      className={cn(
        kpiCardVariants({ variant }),
        isUsageStatusCard && "min-h-[140px] overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        {IconComponent && <IconComponent className={cn("w-4 h-4 text-accent-energy", iconClassName)} />}
        <span className="text-xs text-white/40">{label.toUpperCase()}</span>
      </div>

      <div className="flex items-baseline gap-2">
        <p
          className={cn(
            "tabular-nums",
            isUsageStatusCard
              ? "text-xl break-words leading-snug"
              : "text-display",
          )}
        >
          {value}
        </p>
        {unit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-small text-text-token-secondary">{unit}</span>
            </TooltipTrigger>
            <TooltipContent>{unit === "kWh" ? "Kilowatt hours" : unit === "kL" ? "Kilolitres" : unit === "GJ" ? "Gigajoules" : unit}</TooltipContent>
          </Tooltip>
        )}
      </div>

      {subtitle && (
        <p
          className={cn(
            "mt-1",
            isUsageStatusCard
              ? "text-sm text-muted-foreground break-words leading-snug"
              : "text-small text-text-token-secondary",
          )}
        >
          {subtitle}
        </p>
      )}

      <p className={cn("text-small mt-2 flex items-center gap-1", trendColor)}>
        <trend.Icon className="w-3 h-3" />
        {trendLabel ?? `${trendValue} vs ${trendPeriod}`}
      </p>
    </Card>
  );
};

export default KPICard;
