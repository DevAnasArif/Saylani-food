import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ModeToggle } from '@/components/mode-toggle';
import {
  LogOut,
  User,
  Menu,
  LayoutDashboard,
  UserPlus,
  Users,
  Calendar,
  MapPin,
  Truck
} from 'lucide-react';
import saylaniLogo from '@/assets/saylani-logo.png';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      title: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      show: true,
    },
    {
      title: 'Register Beneficiary',
      href: '/register',
      icon: UserPlus,
      show: true,
    },
    {
      title: 'Distribution',
      href: '/distribution',
      icon: Truck,
      show: true,
    },
    {
      title: 'Beneficiaries',
      href: '/beneficiaries',
      icon: Users,
      show: user?.role === 'admin',
    },
    {
      title: 'Scheduling',
      href: '/scheduling',
      icon: Calendar,
      show: user?.role === 'admin',
    },
    {
      title: 'Centers',
      href: '/centres',
      icon: MapPin,
      show: user?.role === 'admin',
    },
  ];

  const filteredNavItems = navItems.filter((item) => item.show);

  return (
    <header className="h-16 lg:h-20 border-b border-white/20 bg-white/70 dark:bg-black/40 backdrop-blur-xl px-4 lg:px-6 flex items-center justify-between sticky top-0 z-50 transition-all duration-300 shadow-sm">
      <div className="flex items-center gap-2 lg:gap-8">
        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden shrink-0">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] p-0 bg-background/95 backdrop-blur-xl border-r border-border">
            <div className="p-6 border-b border-border/50">
              <h2 className="font-bold text-lg tracking-tight text-foreground">Saylani Welfare</h2>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Distribution System</p>
            </div>
            <div className="flex flex-col gap-1 p-4">
              {filteredNavItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                    location.pathname === item.href
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.title}
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>

        {/* Logo Text Only */}
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <h1 className="font-bold text-xl tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Saylani Welfare</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Food Distribution System</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border border-transparent",
                location.pathname === item.href
                  ? "bg-primary/10 text-primary border-primary/20 shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.title}
            </Link>
          ))}
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-4">
        <ModeToggle />

        <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-border/50">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium leading-none text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize mt-1">{user?.role}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 ring-2 ring-white/20">
            <User className="w-4 h-4" />
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full w-9 h-9"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
};
