import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ResidentialNarrative } from "@/lib/residential/intelligence";

type ResidentialNarrativeSummaryProps = {
  title: string;
  narrative: ResidentialNarrative;
  actionLabel?: string;
  onAction?: () => void;
  footerLinkLabel?: string;
  onFooterLink?: () => void;
  className?: string;
  compact?: boolean;
};

const sectionLabelClassName = "text-[0.7rem] uppercase tracking-[0.18em] text-white/45";
const bodyTextClassName = "text-sm text-white/70";

const ResidentialNarrativeSummary = ({
  title,
  narrative,
  actionLabel,
  onAction,
  footerLinkLabel,
  onFooterLink,
  className,
  compact = false,
}: ResidentialNarrativeSummaryProps) => {
  return (
    <Card
      className={cn(
        "border border-blue-400/20 bg-gradient-to-b from-blue-500/[0.08] to-transparent shadow-[0_0_20px_rgba(59,130,246,0.15)]",
        className,
      )}
    >
      <div className={cn("space-y-4 p-card-pad", compact && "space-y-3")}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-base font-medium text-text-token-primary">{title}</p>
          {actionLabel && onAction ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs font-medium text-accent-brand hover:bg-transparent hover:text-white"
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          ) : null}
        </div>

        <div className={cn("space-y-5", compact && "space-y-4")}>
          <div className="space-y-1.5">
            <p className={sectionLabelClassName}>WHAT CHANGED</p>
            <p className={bodyTextClassName}>{narrative.whatChanged}</p>
          </div>
          <div className="space-y-1.5">
            <p className={sectionLabelClassName}>WHY IT MATTERS</p>
            <p className={bodyTextClassName}>{narrative.whyItMatters}</p>
          </div>
          <div className="space-y-1.5">
            <p className={sectionLabelClassName}>BEST NEXT STEP</p>
            <p className={bodyTextClassName}>{narrative.bestNextStep}</p>
          </div>
        </div>

        {footerLinkLabel && onFooterLink ? (
          <button
            type="button"
            className="text-left text-xs font-medium text-accent-brand/85 transition-colors hover:text-white"
            onClick={onFooterLink}
          >
            {footerLinkLabel}
          </button>
        ) : null}
      </div>
    </Card>
  );
};

export default ResidentialNarrativeSummary;
