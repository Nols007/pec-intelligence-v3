import { useState } from "react";
import KPICard from "@/components/KPICard";
import InsightCard from "@/components/InsightCard";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer } from "recharts";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-overlay border border-surface-border rounded-lg px-3 py-2 text-sm">
      <p className="text-text-token-primary font-medium">{label} Mar — {payload[0].value} kWh</p>
      <p className="text-text-token-secondary">R {payload[0].payload.cost}</p>
    </div>
  );
};

const ResidentialUsage = () => {
  const [period, setPeriod] = useState("this-month");
  const selectedUnit = useSelectedUnit();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-heading">Usage</h1>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-36 bg-surface-raised border-surface-border text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-surface-overlay border-surface-border">
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="last-month">Last Month</SelectItem>
            <SelectItem value="3-months">Last 3 Months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chart */}
      <Card className="p-4 bg-surface-raised border-surface-border">
        <p className="text-micro text-text-token-disabled mb-3">DAILY ELECTRICITY (kWh)</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={selectedUnit.usage.dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
              <XAxis dataKey="day" stroke="hsl(215 14% 62%)" tick={{ fontSize: 10 }} />
              <YAxis stroke="hsl(215 14% 62%)" tick={{ fontSize: 10 }} />
              <RTooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="kWh"
                stroke="hsl(225 75% 55%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(225 75% 55%)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* KPIs */}
      <KPICard
        label="Projected This Cycle"
        value={selectedUnit.usage.projectedCycleCost}
        subtitle={selectedUnit.usage.projectedCycleSubtitle}
        trendDirection="up"
        trendValue={selectedUnit.usage.projectedCycleTrendValue}
        trendPeriod="last month"
      />

      <KPICard
        label="vs Last Month"
        value={selectedUnit.usage.comparisonValue}
        subtitle={selectedUnit.usage.comparisonSubtitle}
        trendDirection="up"
        trendValue={selectedUnit.usage.comparisonTrendValue}
        trendPeriod={selectedUnit.usage.comparisonPeriod}
      />

      {/* Insight */}
      <InsightCard
        narratives={selectedUnit.usage.insights}
        suggestedActions={[{ label: "View Daily Breakdown" }]}
      />
    </div>
  );
};

export default ResidentialUsage;
