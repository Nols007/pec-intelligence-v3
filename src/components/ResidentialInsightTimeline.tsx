import { MessageCircle, ReceiptText, Waves, Zap, Flame, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  ResidentialIntelligenceEvent,
  ResidentialIntelligenceEventStatus,
  ResidentialIntelligenceUtility,
} from "@/lib/residential/intelligence";

type ResidentialInsightTimelineProps = {
  title?: string;
  events: ResidentialIntelligenceEvent[];
  className?: string;
};

const getStatusBadgeClass = (status: ResidentialIntelligenceEventStatus) => {
  if (status === "elevated") {
    return "bg-status-warning/15 text-status-warning border-status-warning/30";
  }

  if (status === "open") {
    return "bg-status-warning/15 text-status-warning border-status-warning/30";
  }

  if (status === "in_progress") {
    return "bg-status-info/15 text-status-info border-status-info/30";
  }

  if (status === "resolved") {
    return "bg-status-success/15 text-status-success border-status-success/30";
  }

  return "bg-surface-base text-text-token-secondary border-surface-border";
};

const getStatusLabel = (status: ResidentialIntelligenceEventStatus) => {
  if (status === "in_progress") return "In progress";
  if (status === "elevated") return "Elevated";
  if (status === "open") return "Open";
  if (status === "resolved") return "Resolved";
  if (status === "stable") return "Stable";
  return "Info";
};

const getUtilityIcon = (utility: ResidentialIntelligenceUtility) => {
  if (utility === "electricity") {
    return <Zap className="h-4 w-4 text-amber-400" />;
  }

  if (utility === "water") {
    return <Waves className="h-4 w-4 text-sky-400" />;
  }

  if (utility === "gas") {
    return <Flame className="h-4 w-4 text-slate-300" />;
  }

  if (utility === "billing") {
    return <ReceiptText className="h-4 w-4 text-emerald-300" />;
  }

  if (utility === "support") {
    return <MessageCircle className="h-4 w-4 text-blue-300" />;
  }

  return <Info className="h-4 w-4 text-white/60" />;
};

const ResidentialInsightTimeline = ({
  title = "Recent Intelligence",
  events,
  className,
}: ResidentialInsightTimelineProps) => {
  return (
    <Card className={cn("border-surface-border bg-surface-raised p-card-pad", className)}>
      <div className="space-y-4">
        <p className="text-base font-medium text-text-token-primary">{title}</p>
        <div className="space-y-3">
          {events.map((event, index) => (
            <div
              key={event.id}
              className={cn(
                "flex items-start gap-3",
                index < events.length - 1 && "border-b border-white/5 pb-3",
              )}
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-base">
                {getUtilityIcon(event.utility)}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-token-primary">{event.title}</p>
                    <p className="mt-1 text-sm text-white/70">{event.detail}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                      {event.timeLabel}
                    </span>
                    <Badge className={`${getStatusBadgeClass(event.status)} text-[0.55rem] px-1.5 py-0`}>
                      {getStatusLabel(event.status)}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default ResidentialInsightTimeline;
