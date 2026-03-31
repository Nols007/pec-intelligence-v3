import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, Legend } from "recharts";
import AnnotationMarker from "@/components/AnnotationMarker";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const chartData = months.slice(0, 6).map((m) => ({
  month: m,
  "Sandton Office": Math.round(3500 + Math.random() * 1500),
  "Greenfields": Math.round(1800 + Math.random() * 800),
  "Rosebank": Math.round(1400 + Math.random() * 600),
  "Parkview": Math.round(700 + Math.random() * 400),
  "Centurion": Math.round(5000 + Math.random() * 2000),
  avgBand: Math.round(2500 + Math.random() * 200),
}));

const periods = ["Current Billing Cycle", "Last 3M", "Last 12M", "Custom"] as const;
const siteColors: Record<string, string> = {
  "Sandton Office": "hsl(225 75% 55%)",
  "Greenfields": "hsl(168 70% 50%)",
  "Rosebank": "hsl(38 92% 55%)",
  "Parkview": "hsl(152 60% 48%)",
  "Centurion": "hsl(0 72% 55%)",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-overlay border border-surface-border rounded-lg px-3 py-2 text-sm space-y-1">
      <p className="text-text-token-primary font-medium">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }} className="text-xs">{p.dataKey}: {p.value.toLocaleString()} kWh</p>
      ))}
    </div>
  );
};

const ConsumptionAnalytics = () => {
  const [period, setPeriod] = useState<string>("Last 3M");
  const [hiddenSites, setHiddenSites] = useState<Set<string>>(new Set());

  const toggleSite = (site: string) => {
    setHiddenSites((prev) => {
      const next = new Set(prev);
      next.has(site) ? next.delete(site) : next.add(site);
      return next;
    });
  };

  return (
    <div className="space-y-section">
      {/* Period selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-heading">Consumption Analytics</h2>
        <div className="flex gap-1 bg-surface-raised rounded-lg p-1 border border-surface-border">
          {periods.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={period === p ? "default" : "ghost"}
              className="text-xs h-7"
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <Card className="p-card-pad bg-surface-raised border-surface-border">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 12% 24%)" />
              <XAxis dataKey="month" stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
              <YAxis stroke="hsl(215 14% 62%)" tick={{ fontSize: 11 }} />
              <RTooltip content={<CustomTooltip />} />
              {Object.entries(siteColors).map(([site, color]) =>
                !hiddenSites.has(site) && (
                  <Area
                    key={site}
                    type="monotone"
                    dataKey={site}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                )
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-surface-border">
          {Object.entries(siteColors).map(([site, color]) => (
            <button
              key={site}
              onClick={() => toggleSite(site)}
              className={`flex items-center gap-1.5 text-xs transition-opacity ${hiddenSites.has(site) ? "opacity-30" : ""}`}
            >
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
              {site}
            </button>
          ))}
        </div>
      </Card>

      {/* Annotation */}
      <AnnotationMarker
        annotations={[
          {
            title: "Reporting Normalisation",
            complexity: "critical" as const,
            description: "Different municipalities report consumption in different units and billing periods. The normalisation layer must handle unit conversion, period alignment, and partial-period proration without losing source fidelity.",
          },
        ]}
      />
    </div>
  );
};

export default ConsumptionAnalytics;
