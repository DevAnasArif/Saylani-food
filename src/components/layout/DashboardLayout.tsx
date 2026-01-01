import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

const DashboardLayoutContent = ({ children, requireAdmin = false }: DashboardLayoutProps) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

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
    <div className="min-h-screen flex flex-col bg-background transition-colors duration-300">
      <Header />
      <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col">
        <main className="flex-1 p-4 lg:p-6 w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export const DashboardLayout = (props: DashboardLayoutProps) => {
  return (
    <DashboardLayoutContent {...props} />
  );
};
