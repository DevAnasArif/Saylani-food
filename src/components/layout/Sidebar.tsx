import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Calendar,
  Package,
  MapPin,
  X,
  Menu,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useState } from 'react';
import saylaniLogo from '@/assets/saylani-logo.png';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Preload the logo image to prevent flicker
const preloadedLogo = new Image();
preloadedLogo.src = saylaniLogo;

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', adminOnly: false },
  { icon: UserPlus, label: 'Register Beneficiary', path: '/register', adminOnly: false },
  { icon: Users, label: 'Beneficiaries', path: '/beneficiaries', adminOnly: true },
  { icon: Calendar, label: 'Scheduling', path: '/scheduling', adminOnly: true },
  { icon: Package, label: 'Distribution', path: '/distribution', adminOnly: false },
  { icon: MapPin, label: 'Distribution Centres', path: '/centres', adminOnly: true },
];

export const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { isSidebarCollapsed, toggleSidebar } = useLayout();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const filteredNavItems = navItems.filter(
    item => !item.adminOnly || user?.role === 'admin'
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        aria-label={isMobileOpen ? "Close menu" : "Open menu"}
        className="lg:hidden fixed top-3 left-3 z-50 h-10 w-10 rounded-full bg-white/80 backdrop-blur-md shadow-sm border border-border hover:bg-white text-foreground"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-40 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-white/80 dark:bg-sidebar-background/80 backdrop-blur-xl border-r border-border/50 shadow-xl z-40 transform transition-all duration-300 ease-in-out',
          isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0',
          !isMobileOpen && (isSidebarCollapsed ? 'lg:w-20' : 'lg:w-72')
        )}
      >
        <div className="flex flex-col h-full relative overflow-hidden">
          {/* Logo */}
          <div className={cn("relative z-10 transition-all duration-300", isSidebarCollapsed ? "p-4" : "p-6 pb-2")}>
            <div className={cn(
              "bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-2xl shadow-sm border border-white/60 dark:border-white/10 flex items-center justify-center transition-all duration-300",
              isSidebarCollapsed ? "p-2 w-12 h-12 mx-auto" : "p-4 w-full"
            )}>
              <img
                src={saylaniLogo}
                alt="Saylani Welfare"
                className={cn("object-contain transition-all duration-300", isSidebarCollapsed ? "w-8 h-8" : "w-auto h-12")}
                loading="eager"
              />
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-4 py-6">
            <nav className="space-y-2">
              {filteredNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Tooltip key={item.path} delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.path}
                        onClick={() => setIsMobileOpen(false)}
                        className={cn(
                          'group flex items-center px-4 py-3.5 rounded-xl transition-all duration-300 relative overflow-hidden',
                          isSidebarCollapsed && !isMobileOpen ? 'justify-center px-2' : 'justify-between',
                          isActive
                            ? 'bg-primary/5 text-primary font-semibold shadow-sm ring-1 ring-primary/10'
                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                        )}
                      >
                        <div className={cn("flex items-center gap-3 relative z-10", isSidebarCollapsed && !isMobileOpen && "justify-center")}>
                          <item.icon className={cn("w-5 h-5 transition-transform duration-300", isActive ? "scale-110 text-primary" : "group-hover:scale-110 group-hover:text-primary")} />
                          {(!isSidebarCollapsed || isMobileOpen) && (
                            <span className="text-sm tracking-wide animate-fade-in">{item.label}</span>
                          )}
                        </div>
                        {isActive && !isSidebarCollapsed && (
                          <ChevronRight className="w-4 h-4 opacity-80 text-primary animate-slide-in" />
                        )}
                      </Link>
                    </TooltipTrigger>
                    {isSidebarCollapsed && !isMobileOpen && (
                      <TooltipContent side="right" className="ml-2">
                        {item.label}
                      </TooltipContent>
                    )}
                  </Tooltip>
                );
              })}
            </nav>
          </ScrollArea>

          {/* Sidebar Toggle Button (Desktop Only) */}
          <div className="hidden lg:flex justify-end p-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground"
            >
              {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </Button>
          </div>

          {/* User Role Badge */}
          <div className="p-6 mt-auto relative z-10">
            <div className={cn(
              "rounded-2xl bg-secondary/50 border border-border backdrop-blur-md transition-all duration-300",
              isSidebarCollapsed ? "p-2 aspect-square flex items-center justify-center" : "p-4"
            )}>
              <div className={cn("flex items-center gap-3", isSidebarCollapsed && "justify-center gap-0")}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 shadow-md ring-2 ring-white dark:ring-white/10">
                  <span className="text-white font-bold text-lg">{user?.role?.[0]?.toUpperCase()}</span>
                </div>
                {(!isSidebarCollapsed || isMobileOpen) && (
                  <div className="overflow-hidden animate-fade-in">
                    <p className="text-xs text-muted-foreground font-medium">Current Role</p>
                    <p className="text-sm font-bold text-foreground capitalize truncate">{user?.role}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
