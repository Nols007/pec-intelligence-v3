import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X } from "lucide-react";

const pills = [
  { label: "Residential", path: "/residential" },
  { label: "Portfolio", path: "/portfolio" },
  { label: "Intelligence", path: "/intelligence" },
] as const;

const DemoBanner = () => {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Only show when ?demo=true
  const params = new URLSearchParams(location.search);
  if (!params.get("demo") || dismissed) return null;

  const currentPath = location.pathname;

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-accent-brand/90 backdrop-blur-sm text-white flex items-center justify-center gap-4 px-4 py-2 text-sm">
      <span className="text-micro font-semibold tracking-wider">DEMO MODE</span>
      <div className="flex gap-1.5">
        {pills.map((p) => (
          <button
            key={p.path}
            onClick={() => navigate(p.path + "?demo=true")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              currentPath.startsWith(p.path)
                ? "bg-white/25 text-white"
                : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <button onClick={() => setDismissed(true)} className="ml-2 text-white/60 hover:text-white transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default DemoBanner;
