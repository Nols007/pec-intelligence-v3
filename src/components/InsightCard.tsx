import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw, ArrowRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

interface SuggestedAction {
  label: string;
  onClick?: () => void;
}

interface InsightSection {
  icon?: ReactNode;
  title: string;
  detail: string;
}

interface InsightCardProps {
  title?: string;
  narratives: string[];
  sections?: InsightSection[];
  suggestedActions?: SuggestedAction[];
  showRegenerate?: boolean;
  regenerateLabel?: string;
  onRegenerate?: () => void;
  regenerateDisabled?: boolean;
  actionsLabel?: string;
  actionsContainerClassName?: string;
  actionButtonClassName?: string;
  primaryActionButtonClassName?: string;
  paddingClassName?: string;
  sectionsClassName?: string;
  sectionClassName?: string;
  sectionTitleClassName?: string;
  sectionDetailClassName?: string;
  className?: string;
}

const InsightCard = ({
  title = "Intelligence Summary",
  narratives,
  sections = [],
  suggestedActions = [],
  showRegenerate = true,
  regenerateLabel = "Regenerate",
  onRegenerate,
  regenerateDisabled = false,
  actionsLabel = "SUGGESTED ACTIONS",
  actionsContainerClassName,
  actionButtonClassName,
  primaryActionButtonClassName,
  paddingClassName = "p-card-pad",
  sectionsClassName,
  sectionClassName,
  sectionTitleClassName,
  sectionDetailClassName,
  className,
}: InsightCardProps) => {
  const [narrativeIndex, setNarrativeIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setNarrativeIndex(0);
    setExpanded(false);
  }, [narratives]);

  const handleRegenerate = () => {
    if (onRegenerate) {
      onRegenerate();
      return;
    }

    setNarrativeIndex((prev) => (prev + 1) % narratives.length);
    setExpanded(false);
  };

  const currentNarrative = narratives[narrativeIndex];
  const isLong = showRegenerate && currentNarrative.length > 200;
  const displayText = !expanded && isLong ? currentNarrative.slice(0, 200) + "…" : currentNarrative;
  const hasSections = sections.length > 0;

  return (
    <Card className={cn(
      "border-l-[3px] border-l-accent-brand bg-accent-brand/15 border-none backdrop-blur-md overflow-hidden h-fit",
      className
    )}>
      {/* Header */}
      <div className={cn("flex items-center pb-0", showRegenerate ? "justify-between" : "justify-start", paddingClassName)}>
        <div className="flex items-center gap-2">
          <span className="text-accent-brand text-lg">✦</span>
          <h3 className="text-base font-medium">{title}</h3>
        </div>
        {showRegenerate && (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRegenerate}
            disabled={regenerateDisabled}
            className="text-text-token-secondary hover:text-text-token-primary disabled:opacity-70"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 mr-1", regenerateDisabled && "animate-spin")} />
            {regenerateLabel}
          </Button>
        )}
      </div>

      {/* Narrative */}
      <div className={cn("pt-4", paddingClassName)}>
        {hasSections ? (
          <div className={cn("space-y-3", sectionsClassName)}>
            {sections.map((section) => (
              <div key={section.title} className={sectionClassName}>
                <p className={cn("flex items-center gap-1.5 text-xs text-white/40", sectionTitleClassName)}>
                  {section.icon ? <span className="shrink-0">{section.icon}</span> : null}
                  {section.title}
                </p>
                <p className={cn("mt-1 text-sm leading-relaxed text-white/70", sectionDetailClassName)}>
                  {section.detail}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="text-body text-text-token-primary leading-relaxed">{displayText}</p>
            {isLong && !expanded && (
              <button
                onClick={() => setExpanded(true)}
                className="text-accent-brand text-small mt-1 hover:underline"
              >
                Read full analysis →
              </button>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      {suggestedActions.length > 0 && (
        <div className={cn("border-t border-white/5 pt-3", paddingClassName)}>
          <p className="text-xs text-white/40 mb-2">{actionsLabel}</p>
          <div className={actionsContainerClassName ?? "flex flex-wrap gap-2"}>
            {suggestedActions.map((action, index) => (
              <Button
                key={action.label}
                size="sm"
                variant="outline"
                onClick={action.onClick}
                className={cn(
                  "border-accent-brand/30 text-accent-brand hover:bg-accent-brand/10",
                  actionButtonClassName,
                  index === 0 && primaryActionButtonClassName,
                )}
              >
                <ArrowRight className="w-3 h-3 mr-1" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default InsightCard;
