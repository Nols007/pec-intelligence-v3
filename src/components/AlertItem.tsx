import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type ReactNode } from "react";
import { XCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

const alertVariants = cva(
  "p-card-pad rounded-xl border-none backdrop-blur-md transition-colors",
  {
    variants: {
      severity: {
        critical: "border-l-[3px] border-l-status-critical bg-status-critical/10",
        warning: "border-l-[3px] border-l-status-warning bg-status-warning/15",
        opportunity: "border-l-[3px] border-l-status-success bg-status-success/15",
        info: "border-l-[3px] border-l-status-info bg-status-info/15",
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
  metaClassName?: string;
  primaryAction?: { label: string; onClick?: () => void; disabled?: boolean };
  footerContent?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

const AlertItem = ({
  severity = "info",
  title,
  detail,
  meta,
  metaClassName,
  primaryAction,
  footerContent,
  onDismiss,
  dismissLabel = "Dismiss",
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
            <span className={cn("text-xs", config.color)}>{config.label}</span>
          </div>
          <p className="mt-1 text-base font-medium text-text-token-primary">{title}</p>
          <p className="mt-0.5 text-sm text-white/70">{detail}</p>
          {meta && <p className={cn("mt-1 text-xs", metaClassName ?? "text-white/40")}>{meta}</p>}
          {primaryAction && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={primaryAction.onClick} disabled={primaryAction.disabled}>
                {primaryAction.label}
              </Button>
              {dismissible && onDismiss && (
                <Button size="sm" variant="ghost" onClick={onDismiss}>{dismissLabel}</Button>
              )}
            </div>
          )}
          {footerContent && <div className="mt-3">{footerContent}</div>}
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
