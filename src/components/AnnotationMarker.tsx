import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

type ComplexityLevel = "low" | "medium" | "high" | "critical";

interface Annotation {
  title: string;
  complexity: ComplexityLevel;
  description: string;
}

interface AnnotationMarkerProps {
  annotations: Annotation[];
  className?: string;
}

const complexityConfig: Record<ComplexityLevel, { bars: number; color: string; label: string }> = {
  low: { bars: 3, color: "bg-status-success", label: "LOW" },
  medium: { bars: 5, color: "bg-status-info", label: "MEDIUM" },
  high: { bars: 8, color: "bg-status-warning", label: "HIGH" },
  critical: { bars: 10, color: "bg-status-critical", label: "CRITICAL" },
};

const ComplexityBar = ({ level }: { level: ComplexityLevel }) => {
  const config = complexityConfig[level];
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className={cn("w-2 h-3 rounded-sm", i < config.bars ? config.color : "bg-surface-border")}
          />
        ))}
      </div>
      <span className={cn("text-micro", config.color.replace("bg-", "text-"))}>{config.label}</span>
    </div>
  );
};

const AnnotationMarker = ({ annotations, className }: AnnotationMarkerProps) => {
  if (annotations.length === 0) return null;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "fixed top-4 right-4 z-50 border-surface-border bg-surface-raised hover:bg-surface-overlay",
            className
          )}
        >
          <Wrench className="w-4 h-4 mr-2" />
          {annotations.length} Design Decision{annotations.length > 1 ? "s" : ""}
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-surface-raised border-surface-border overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-text-token-primary">
            <Wrench className="w-5 h-5" />
            Design Decisions
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          {annotations.map((ann, i) => (
            <div key={i} className="space-y-2">
              <h3 className="text-micro text-text-token-primary">{ann.title.toUpperCase()}</h3>
              <ComplexityBar level={ann.complexity} />
              <p className="text-body text-text-token-secondary leading-relaxed">{ann.description}</p>
              {i < annotations.length - 1 && <div className="border-b border-surface-border pt-2" />}
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AnnotationMarker;
