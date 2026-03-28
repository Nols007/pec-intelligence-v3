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

          {/* Residential (mobile) */}
          <Route path="/residential" element={<ResidentialShell />}>
            <Route index element={<Placeholder title="Residential Home" />} />
            <Route path="usage" element={<Placeholder title="Usage" />} />
            <Route path="meters" element={<Placeholder title="Meters" />} />
            <Route path="bills" element={<Placeholder title="Bills" />} />
            <Route path="support" element={<Placeholder title="Support" />} />
          </Route>

          {/* Portfolio (desktop) */}
          <Route path="/portfolio" element={<PortfolioShell />}>
            <Route index element={<Placeholder title="Portfolio Dashboard" />} />
            <Route path="map" element={<Placeholder title="Map View" />} />
            <Route path="sites" element={<Placeholder title="Site List" />} />
            <Route path="meters" element={<Placeholder title="All Meters" />} />
            <Route path="consumption" element={<Placeholder title="Consumption" />} />
            <Route path="billing" element={<Placeholder title="Billing" />} />
            <Route path="reports" element={<Placeholder title="Reports" />} />
            <Route path="settings" element={<Placeholder title="Settings" />} />
          </Route>

          {/* Intelligence (desktop) */}
          <Route path="/intelligence" element={<IntelligenceShell />}>
            <Route index element={<Placeholder title="National Feed" />} />
            <Route path="map" element={<Placeholder title="Regional Map" />} />
            <Route path="clients" element={<Placeholder title="Client Overview" />} />
            <Route path="anomalies" element={<Placeholder title="Site Anomalies" />} />
            <Route path="meters" element={<Placeholder title="Meter Status" />} />
            <Route path="connectors" element={<Placeholder title="Connector Health" />} />
            <Route path="users" element={<Placeholder title="Users & Roles" />} />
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
