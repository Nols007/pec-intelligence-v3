import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

interface SuggestedAction {
  label: string;
  onClick?: () => void;
}

interface InsightCardProps {
  title?: string;
  narratives: string[];
  suggestedActions?: SuggestedAction[];
  regenerateLabel?: string;
  actionsLabel?: string;
  className?: string;
}

const InsightCard = ({
  title = "Intelligence Summary",
  narratives,
  suggestedActions = [],
  regenerateLabel = "Regenerate",
  actionsLabel = "SUGGESTED ACTIONS",
  className,
}: InsightCardProps) => {
  const [narrativeIndex, setNarrativeIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setNarrativeIndex(0);
    setExpanded(false);
  }, [narratives]);

  const handleRegenerate = () => {
    setNarrativeIndex((prev) => (prev + 1) % narratives.length);
    setExpanded(false);
  };

  const currentNarrative = narratives[narrativeIndex];
  const isLong = currentNarrative.length > 200;
  const displayText = !expanded && isLong ? currentNarrative.slice(0, 200) + "…" : currentNarrative;

  return (
    <Card className={cn(
      "border-l-[3px] border-l-accent-brand bg-accent-brand/15 border-none backdrop-blur-md overflow-hidden h-fit",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-card-pad pb-0">
        <div className="flex items-center gap-2">
          <span className="text-accent-brand text-lg">✦</span>
          <h3 className="text-subhead">{title}</h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleRegenerate}
          className="text-text-token-secondary hover:text-text-token-primary"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1" />
          {regenerateLabel}
        </Button>
      </div>

      {/* Narrative */}
      <div className="px-card-pad py-4">
        <p className="text-body text-text-token-primary leading-relaxed">{displayText}</p>
        {isLong && !expanded && (
          <button
            onClick={() => setExpanded(true)}
            className="text-accent-brand text-small mt-1 hover:underline"
          >
            Read full analysis →
          </button>
        )}
      </div>

      {/* Actions */}
      {suggestedActions.length > 0 && (
        <div className="px-card-pad pb-card-pad border-t border-white/5 pt-3">
          <p className="text-micro text-text-token-disabled mb-2">{actionsLabel}</p>
          <div className="flex flex-wrap gap-2">
            {suggestedActions.map((action) => (
              <Button
                key={action.label}
                size="sm"
                variant="outline"
                onClick={action.onClick}
                className="border-accent-brand/30 text-accent-brand hover:bg-accent-brand/10"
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
