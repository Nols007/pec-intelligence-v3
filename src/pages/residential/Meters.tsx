import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Droplets, Flame, CheckCircle, AlertTriangle } from "lucide-react";
import { useSelectedUnit } from "@/lib/residential/selectedUnit";

interface MeterCardProps {
  icon: React.ReactNode;
  label: string;
  meterId: string;
  stsVersion?: string;
  lastRead: string;
  status: "active" | "offline" | "not-installed";
  balance?: string;
  stale?: boolean;
}

const MeterCard = ({ icon, label, meterId, stsVersion, lastRead, status, balance, stale }: MeterCardProps) => (
  <Card className="p-card-pad bg-surface-raised border-surface-border">
    <div className="flex items-center gap-2 mb-3">
      {icon}
      <span className="text-subhead text-text-token-primary">{label}</span>
    </div>

    {status === "not-installed" ? (
      <div className="py-2">
        <p className="text-body text-text-token-disabled">No meter connected</p>
        <p className="text-small text-text-token-disabled mt-1">Status: — Not installed</p>
      </div>
    ) : (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <p className="text-small text-text-token-secondary">Meter: {meterId}</p>
          {stsVersion && (
            <Badge className={`text-[0.6rem] px-1.5 py-0 ${
              stsVersion === "STS-2"
                ? "bg-status-success/15 text-status-success border-status-success/30"
                : "bg-status-warning/15 text-status-warning border-status-warning/30"
            }`}>
              {stsVersion} {stsVersion === "STS-2" ? "✓" : "⚠"}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          <p className="text-small text-text-token-secondary">Last read: {lastRead}</p>
          {stale && <AlertTriangle className="w-3 h-3 text-status-warning" />}
        </div>
        <div className="flex items-center gap-1.5">
          <p className="text-small text-text-token-secondary">Status:</p>
          {status === "active" ? (
            <Badge className="bg-status-success/15 text-status-success border-status-success/30 text-[0.6rem] px-1.5 py-0">
              <CheckCircle className="w-2.5 h-2.5 mr-1" /> Active
            </Badge>
          ) : (
            <Badge className="bg-status-critical/15 text-status-critical border-status-critical/30 text-[0.6rem] px-1.5 py-0">
              Offline
            </Badge>
          )}
        </div>
        {balance && (
          <p className="text-small text-text-token-secondary">Prepaid balance: <span className="text-text-token-primary font-medium">{balance}</span></p>
        )}
      </div>
    )}
  </Card>
);

const ResidentialMeters = () => {
  const selectedUnit = useSelectedUnit();

  const getMeterIcon = (utilityType: "electricity" | "water" | "gas") => {
    if (utilityType === "electricity") return <Zap className="w-5 h-5 text-status-warning" />;
    if (utilityType === "water") return <Droplets className="w-5 h-5 text-status-info" />;
    return <Flame className="w-5 h-5 text-text-token-disabled" />;
  };

  return (
    <div className="space-y-5">
      <h1 className="text-heading">My Meters</h1>

      {selectedUnit.meters.map((meter) => (
        <MeterCard
          key={meter.key}
          icon={getMeterIcon(meter.utilityType)}
          label={meter.label}
          meterId={meter.meterId}
          stsVersion={meter.stsVersion}
          lastRead={meter.lastRead}
          status={meter.status}
          balance={meter.balance}
          stale={meter.stale}
        />
      ))}
    </div>
  );
};

export default ResidentialMeters;
