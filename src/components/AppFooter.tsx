import { useNavigate, useLocation } from "react-router-dom";
import pecLogo from "@/assets/pec-logo.png";

const footerLinks = [
  { label: "Style Guide", path: "/style-guide" },
  { label: "Residential", path: "/residential" },
  { label: "Portfolio", path: "/portfolio" },
  { label: "Intelligence", path: "/intelligence" },
];

const AppFooter = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <footer className="border-t border-surface-border bg-surface-raised">
      <div className="max-w-6xl mx-auto px-mobile md:px-page py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <img src={pecLogo} alt="PEC" className="h-6 w-auto" />
            <span className="text-micro text-text-token-disabled">Prototype</span>
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center justify-center gap-1">
            {footerLinks.map((link) => {
              const active = location.pathname.startsWith(link.path);
              return (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? "bg-accent-brand/10 text-accent-brand"
                      : "text-text-token-secondary hover:text-text-token-primary hover:bg-surface-overlay"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Copyright */}
          <p className="text-[0.625rem] text-text-token-disabled">
            © {new Date().getFullYear()} PEC
          </p>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;
