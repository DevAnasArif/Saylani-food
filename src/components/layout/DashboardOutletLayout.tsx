import { Outlet } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export const DashboardOutletLayout = () => {
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-transparent relative selection:bg-primary/20">
        {/* Subtle pattern background */}
        <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
        <main className="relative z-0">
          <Outlet />
        </main>
      </div>
    </DashboardLayout>
  );
};
