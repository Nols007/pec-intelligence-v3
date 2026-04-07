import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DemoBanner from "@/components/DemoBanner";
import Login from "@/pages/Login";
import SelectContext from "@/pages/SelectContext";
import StyleGuide from "@/pages/StyleGuide";
import ResidentialShell from "@/layouts/ResidentialShell";
import PortfolioShell from "@/layouts/PortfolioShell";
import IntelligenceShell from "@/layouts/IntelligenceShell";
import Placeholder from "@/pages/Placeholder";
import NotFound from "./pages/NotFound";
import SplashScreen from "@/pages/SplashScreen";
import ResidentialHome from "@/pages/residential/Home";
import ResidentialUsage from "@/pages/residential/Usage";
import ResidentialMeters from "@/pages/residential/Meters";
import ResidentialBills from "@/pages/residential/Bills";
import ResidentialSupport from "@/pages/residential/Support";
import PortfolioDashboard from "@/pages/portfolio/Dashboard";
import SiteDrillDown from "@/pages/portfolio/SiteDrillDown";
import PortfolioMeters from "@/pages/portfolio/Meters";
import PortfolioSites from "@/pages/portfolio/Sites";
import ConsumptionAnalytics from "@/pages/portfolio/Consumption";
import BillingReports from "@/pages/portfolio/BillingReports";
import Operations from "@/pages/portfolio/Operations";
import ExecutiveView from "@/pages/intelligence/ExecutiveView";
import Watchdog from "@/pages/intelligence/Watchdog";
import ConnectorManager from "@/pages/intelligence/ConnectorManager";
import MeterStatus from "@/pages/intelligence/MeterStatus";
import UsersRoles from "@/pages/intelligence/UsersRoles";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DemoBanner />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/select-context" element={<SelectContext />} />
          <Route path="/style-guide" element={<StyleGuide />} />

          {/* Splash */}
          <Route path="/splash/residential" element={<SplashScreen />} />

          {/* Residential (mobile) */}
          <Route path="/residential" element={<ResidentialShell />}>
            <Route index element={<ResidentialHome />} />
            <Route path="usage" element={<ResidentialUsage />} />
            <Route path="meters" element={<ResidentialMeters />} />
            <Route path="bills" element={<ResidentialBills />} />
            <Route path="support" element={<ResidentialSupport />} />
          </Route>

          {/* Portfolio (desktop) */}
          <Route path="/portfolio" element={<PortfolioShell />}>
            <Route index element={<PortfolioDashboard />} />
            <Route path="map" element={<Navigate to="/portfolio" replace />} />
            <Route path="sites" element={<PortfolioSites />} />
            <Route path="sites/:siteName" element={<SiteDrillDown />} />
            <Route path="consumption" element={<ConsumptionAnalytics />} />
            <Route path="billing" element={<BillingReports />} />
            <Route path="meters" element={<PortfolioMeters />} />
            <Route path="operations" element={<Operations />} />
            <Route path="reports" element={<Navigate to="/portfolio/billing" replace />} />
            <Route path="settings" element={<Navigate to="/portfolio" replace />} />
          </Route>

          {/* Intelligence (desktop) */}
          <Route path="/intelligence" element={<IntelligenceShell />}>
            <Route index element={<Watchdog />} />
            <Route path="map" element={<Placeholder title="Regional Map" />} />
            <Route path="clients" element={<Placeholder title="Client Overview" />} />
            <Route path="anomalies" element={<Placeholder title="Site Anomalies" />} />
            <Route path="executive" element={<ExecutiveView />} />
            <Route path="meters" element={<MeterStatus />} />
            <Route path="connectors" element={<ConnectorManager />} />
            <Route path="users" element={<UsersRoles />} />
            <Route path="config" element={<Placeholder title="System Config" />} />
            <Route path="audit" element={<Placeholder title="Audit Log" />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
