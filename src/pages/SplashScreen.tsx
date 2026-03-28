import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import pecLogo from "@/assets/pec-logo.png";

const SplashScreen = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState(0);
  // phases: 0=initial, 1=logo enters, 2=rings pulse, 3=text reveals, 4=progress bar, 5=exit

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 700),
      setTimeout(() => setPhase(3), 1400),
      setTimeout(() => setPhase(4), 2000),
      setTimeout(() => setPhase(5), 3600),
      setTimeout(() => navigate("/residential", { replace: true }), 4200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [navigate]);

  return (
    <div className="fixed inset-0 z-[100] bg-surface-base flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient gradient orbs */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full opacity-0 transition-opacity duration-[2000ms]"
        style={{
          background: "radial-gradient(circle, hsl(225 75% 55% / 0.12) 0%, transparent 70%)",
          opacity: phase >= 1 ? 0.8 : 0,
          top: "20%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full opacity-0 transition-opacity duration-[2500ms]"
        style={{
          background: "radial-gradient(circle, hsl(0 70% 50% / 0.06) 0%, transparent 70%)",
          opacity: phase >= 2 ? 0.6 : 0,
          bottom: "15%",
          right: "20%",
        }}
      />

      {/* Concentric rings */}
      {[1, 2, 3].map((ring) => (
        <div
          key={ring}
          className="absolute rounded-full border transition-all"
          style={{
            width: `${ring * 160}px`,
            height: `${ring * 160}px`,
            borderColor: `hsl(225 75% 55% / ${phase >= 2 ? 0.08 / ring : 0})`,
            transform: `scale(${phase >= 2 ? 1 : 0.6})`,
            opacity: phase >= 2 ? 1 : 0,
            transition: `all ${800 + ring * 200}ms cubic-bezier(0.16, 1, 0.3, 1) ${ring * 120}ms`,
          }}
        />
      ))}

      {/* Logo */}
      <div
        className="relative z-10 transition-all"
        style={{
          transform: phase >= 1
            ? phase >= 5
              ? "scale(1.1) translateY(-8px)"
              : "scale(1) translateY(0px)"
            : "scale(0.7) translateY(20px)",
          opacity: phase >= 1 ? (phase >= 5 ? 0 : 1) : 0,
          filter: phase >= 1 ? "blur(0px)" : "blur(8px)",
          transition: phase >= 5
            ? "all 500ms cubic-bezier(0.4, 0, 1, 1)"
            : "all 800ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <img src={pecLogo} alt="PEC Utility Management" className="h-20 w-auto" />
      </div>

      {/* Tagline */}
      <div
        className="relative z-10 mt-8 text-center transition-all"
        style={{
          transform: phase >= 3 ? "translateY(0px)" : "translateY(12px)",
          opacity: phase >= 3 ? (phase >= 5 ? 0 : 1) : 0,
          filter: phase >= 3 ? "blur(0px)" : "blur(4px)",
          transition: phase >= 5
            ? "all 400ms cubic-bezier(0.4, 0, 1, 1)"
            : "all 600ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <p className="text-subhead text-text-token-primary tracking-wider">Utility Intelligence</p>
        <p className="text-small text-text-token-secondary mt-2">Preparing your dashboard</p>
      </div>

      {/* Progress bar */}
      <div
        className="relative z-10 mt-10 w-48 h-[2px] bg-surface-border rounded-full overflow-hidden transition-opacity duration-500"
        style={{ opacity: phase >= 4 ? (phase >= 5 ? 0 : 1) : 0 }}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: phase >= 4 ? "100%" : "0%",
            background: "linear-gradient(90deg, hsl(225 75% 55%), hsl(225 75% 65%))",
            transition: "width 1500ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </div>

      {/* Particle dots */}
      {phase >= 2 && Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-accent-brand/30"
          style={{
            left: `${20 + i * 12}%`,
            top: `${30 + (i % 3) * 20}%`,
            animation: `float-particle ${3 + i * 0.5}s ease-in-out infinite ${i * 0.3}s`,
            opacity: phase >= 5 ? 0 : 0.4,
            transition: "opacity 400ms",
          }}
        />
      ))}

      <style>{`
        @keyframes float-particle {
          0%, 100% { transform: translateY(0px) scale(1); opacity: 0.3; }
          50% { transform: translateY(-20px) scale(1.5); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
