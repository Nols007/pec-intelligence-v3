import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { XCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

const alertVariants = cva(
  "p-card-pad rounded-lg border transition-colors",
  {
    variants: {
      severity: {
        critical: "border-l-[3px] border-l-status-critical bg-status-critical/8 border-surface-border",
        warning: "border-l-[3px] border-l-status-warning bg-status-warning/5 border-surface-border",
        opportunity: "border-l-[3px] border-l-status-success bg-status-success/5 border-surface-border",
        info: "border-l-[3px] border-l-status-info bg-status-info/5 border-surface-border",
      },
    },
    defaultVariants: { severity: "info" },
  }
);

const severityConfig = {
  critical: { Icon: XCircle, color: "text-status-critical", label: "CRITICAL" },
  warning: { Icon: AlertTriangle, color: "text-status-warning", label: "WARNING" },
  opportunity: { Icon: CheckCircle, color: "text-status-success", label: "OPPORTUNITY" },
  info: { Icon: Info, color: "text-status-info", label: "INFO" },
};

interface AlertItemProps extends VariantProps<typeof alertVariants> {
  title: string;
  detail: string;
  meta?: string;
  primaryAction?: { label: string; onClick?: () => void };
  onDismiss?: () => void;
  className?: string;
}

const AlertItem = ({
  severity = "info",
  title,
  detail,
  meta,
  primaryAction,
  onDismiss,
  className,
}: AlertItemProps) => {
  const config = severityConfig[severity!];
  const dismissible = severity !== "critical";

  return (
    <Card className={cn(alertVariants({ severity }), className)}>
      <div className="flex items-start gap-3">
        <config.Icon className={cn("w-5 h-5 mt-0.5 shrink-0", config.color)} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("text-micro", config.color)}>{config.label}</span>
          </div>
          <p className="text-body text-text-token-primary mt-1">{title}</p>
          <p className="text-small text-text-token-secondary mt-0.5">{detail}</p>
          {meta && <p className="text-micro text-text-token-disabled mt-1">{meta}</p>}
          {primaryAction && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={primaryAction.onClick}>{primaryAction.label}</Button>
              {dismissible && onDismiss && (
                <Button size="sm" variant="ghost" onClick={onDismiss}>Dismiss</Button>
              )}
            </div>
          )}
        </div>
        {dismissible && onDismiss && !primaryAction && (
          <button onClick={onDismiss} className="text-text-token-disabled hover:text-text-token-primary transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </Card>
  );
};

export default AlertItem;
