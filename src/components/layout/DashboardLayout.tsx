import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { LayoutProvider, useLayout } from '@/contexts/LayoutContext';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

const DashboardLayoutContent = ({ children, requireAdmin = false }: DashboardLayoutProps) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const { isSidebarCollapsed } = useLayout();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-primary text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex bg-background transition-colors duration-300">
      <Sidebar />
      <div
        className={cn(
          "flex-1 flex flex-col w-full transition-all duration-300 ease-in-out",
          isSidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
        )}
      >
        <Header />
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export const DashboardLayout = (props: DashboardLayoutProps) => {
  return (
    <LayoutProvider>
      <DashboardLayoutContent {...props} />
    </LayoutProvider>
  );
};
