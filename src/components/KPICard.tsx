import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown, ArrowRight, type LucideIcon } from "lucide-react";

const kpiCardVariants = cva(
  "p-card-pad bg-surface-raised border-surface-border rounded-lg border transition-colors",
  {
    variants: {
      variant: {
        default: "",
        success: "border-l-[3px] border-l-status-success",
        warning: "border-l-[3px] border-l-status-warning",
        critical: "border-l-[3px] border-l-status-critical bg-status-critical/5",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

type TrendDirection = "up" | "down" | "flat";

interface KPICardProps extends VariantProps<typeof kpiCardVariants> {
  label: string;
  value: string;
  unit?: string;
  subtitle?: string;
  trendDirection: TrendDirection;
  trendValue: string;
  trendPeriod: string;
  icon?: LucideIcon;
  className?: string;
}

const trendConfig: Record<TrendDirection, { Icon: LucideIcon; color: string; symbol: string }> = {
  up: { Icon: ArrowUp, color: "text-status-warning", symbol: "↑" },
  down: { Icon: ArrowDown, color: "text-status-success", symbol: "↓" },
  flat: { Icon: ArrowRight, color: "text-text-token-secondary", symbol: "→" },
};

const KPICard = ({
  label,
  value,
  unit,
  subtitle,
  trendDirection,
  trendValue,
  trendPeriod,
  icon: IconComponent,
  variant,
  className,
}: KPICardProps) => {
  const trend = trendConfig[trendDirection];

  return (
    <Card className={cn(kpiCardVariants({ variant }), className)}>
      <div className="flex items-center gap-2 mb-3">
        {IconComponent && <IconComponent className="w-4 h-4 text-accent-energy" />}
        <span className="text-micro text-text-token-secondary">{label.toUpperCase()}</span>
      </div>

      <div className="flex items-baseline gap-2">
        <p className="text-display tabular-nums">{value}</p>
        {unit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-small text-text-token-secondary">{unit}</span>
            </TooltipTrigger>
            <TooltipContent>{unit === "kWh" ? "Kilowatt hours" : unit === "kL" ? "Kilolitres" : unit === "GJ" ? "Gigajoules" : unit}</TooltipContent>
          </Tooltip>
        )}
      </div>

      {subtitle && <p className="text-small text-text-token-secondary mt-1">{subtitle}</p>}

      <p className={cn("text-small mt-2 flex items-center gap-1", trend.color)}>
        <trend.Icon className="w-3 h-3" />
        {trendValue} vs {trendPeriod}
      </p>
    </Card>
  );
};

export default KPICard;
