import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { DashboardOutletLayout } from "@/components/layout/DashboardOutletLayout";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import BeneficiaryRegistration from "@/pages/BeneficiaryRegistration";
import BeneficiaryManagement from "@/pages/BeneficiaryManagement";
import FoodScheduling from "@/pages/FoodScheduling";
import DistributionTracking from "@/pages/DistributionTracking";
import DistributionCentres from "@/pages/DistributionCentres";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />

            {/* Protected dashboard area (keeps Sidebar mounted) */}
            <Route element={<DashboardOutletLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/register" element={<BeneficiaryRegistration />} />
              <Route path="/distribution" element={<DistributionTracking />} />

              {/* Admin-only routes */}
              <Route element={<RequireAdmin />}>
                <Route path="/beneficiaries" element={<BeneficiaryManagement />} />
                <Route path="/scheduling" element={<FoodScheduling />} />
                <Route path="/centres" element={<DistributionCentres />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
