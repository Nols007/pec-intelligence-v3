import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface FPageLayoutProps {
  kpiRow: ReactNode;
  primaryContent: ReactNode;
  insightPanel: ReactNode;
  detailSection: ReactNode;
  className?: string;
}

const FPageLayout = ({
  kpiRow,
  primaryContent,
  insightPanel,
  detailSection,
  className,
}: FPageLayoutProps) => {
  return (
    <div className={cn("space-y-section", className)}>
      {/* Top: KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-component">
        {kpiRow}
      </div>

      {/* Middle: Primary Content + AI Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-component">
        <div>{primaryContent}</div>
        <div>{insightPanel}</div>
      </div>

      {/* Bottom: Detail Table */}
      <div>{detailSection}</div>
    </div>
  );
};

export default FPageLayout;
