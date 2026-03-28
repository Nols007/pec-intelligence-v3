import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Home, Building2, Radar } from "lucide-react";
import pecLogo from "@/assets/pec-logo.png";

const contexts = [
  {
    key: "residential",
    label: "Residential",
    subtitle: "Manage your home utilities",
    icon: Home,
    path: "/splash/residential",
  },
  {
    key: "portfolio",
    label: "Portfolio",
    subtitle: "Manage your properties",
    icon: Building2,
    path: "/portfolio",
  },
  {
    key: "intelligence",
    label: "Intelligence",
    subtitle: "PEC operations console",
    icon: Radar,
    path: "/intelligence",
  },
] as const;

const SelectContext = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-base flex flex-col items-center justify-center p-mobile">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-4">
          <img src={pecLogo} alt="PEC Utility Management" className="h-12 w-auto mx-auto" />
          <div className="space-y-1">
            <h1 className="text-heading">Choose your workspace</h1>
            <p className="text-small text-text-token-secondary">Select a context to continue</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-component">
          {contexts.map((ctx) => (
            <Card
              key={ctx.key}
              onClick={() => navigate(ctx.path)}
              className="group cursor-pointer bg-surface-raised border-surface-border p-card-pad flex flex-col items-center gap-4 text-center
                hover:bg-surface-overlay hover:border-accent-brand/30 transition-all duration-200"
            >
              <div className="w-14 h-14 rounded-2xl bg-accent-brand/10 group-hover:bg-accent-brand/20 flex items-center justify-center transition-colors">
                <ctx.icon className="w-7 h-7 text-accent-brand" />
              </div>
              <div>
                <p className="text-subhead text-text-token-primary">{ctx.label}</p>
                <p className="text-small mt-1">{ctx.subtitle}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectContext;
