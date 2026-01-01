import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getBeneficiaries, getDistributionCenters, getTodayDistributionsCount, getBeneficiaryByCnic } from '@/lib/firebaseService';
import { Beneficiary, DistributionCenter } from '@/types';
import { Users, Package, MapPin, Search, TrendingUp, Loader2, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const [searchCnic, setSearchCnic] = useState('');
  const [searchResult, setSearchResult] = useState<Beneficiary | null>(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [centers, setCenters] = useState<DistributionCenter[]>([]);
  const [stats, setStats] = useState({
    totalBeneficiaries: 0,
    todayDistributions: 0,
    totalCenters: 0,
    pendingApprovals: 0,
  });

  const loadData = useCallback(async () => {
    try {
      const [beneficiaries, distributionCenters, todayCount] = await Promise.all([
        getBeneficiaries(),
        getDistributionCenters(),
        getTodayDistributionsCount(),
      ]);

      setCenters(distributionCenters);
      setStats({
        totalBeneficiaries: beneficiaries.length,
        todayDistributions: todayCount,
        totalCenters: distributionCenters.length,
        pendingApprovals: beneficiaries.filter(b => b.status === 'pending').length,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = async () => {
    if (!searchCnic.trim()) {
      setSearchError('Please enter a CNIC');
      setSearchResult(null);
      return;
    }

    setIsSearching(true);
    try {
      const beneficiary = await getBeneficiaryByCnic(searchCnic.trim());
      if (beneficiary) {
        setSearchResult(beneficiary);
        setSearchError('');
      } else {
        setSearchResult(null);
        setSearchError('No beneficiary found with this CNIC');
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('An error occurred while searching');
    } finally {
      setIsSearching(false);
    }
  };

  const statusColors = {
    pending: 'bg-warning/10 text-warning border-warning/30',
    approved: 'bg-success/10 text-success border-success/30',
    rejected: 'bg-destructive/10 text-destructive border-destructive/30',
    active: 'bg-primary/10 text-primary border-primary/30',
    inactive: 'bg-muted text-muted-foreground border-muted',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent gradient-brand pb-1">Dashboard Overview</h1>
          <p className="text-muted-foreground mt-1 text-lg">Real-time insights on food distribution operations</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white/50 px-4 py-2 rounded-full border border-border backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
          System Operational
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Beneficiaries"
          value={stats.totalBeneficiaries}
          icon={Users}
          color="primary"
          trend="+12% from last month"
        />
        <StatsCard
          title="Distributed Today"
          value={stats.todayDistributions}
          icon={Package}
          color="success"
          trend="Daily Target Met"
        />
        <StatsCard
          title="Distribution Centers"
          value={stats.totalCenters}
          icon={MapPin}
          color="accent"
          trend="All Active"
        />
        <StatsCard
          title="Pending Approvals"
          value={stats.pendingApprovals}
          icon={TrendingUp}
          color="warning"
          trend="Action Required"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Search Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-lg bg-white/80 backdrop-blur-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-80" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Find Beneficiary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  placeholder="Enter CNIC (e.g., 42101-1234567-8)"
                  value={searchCnic}
                  onChange={(e) => setSearchCnic(e.target.value)}
                  className="flex-1 h-12 text-lg shadow-inner bg-white"
                />
                <Button onClick={handleSearch} size="lg" disabled={isSearching} className="h-12 px-8">
                  {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
                </Button>
              </div>

              {searchError && (
                <div className="mt-4 p-4 rounded-lg bg-destructive/5 text-destructive border border-destructive/10 animate-fade-in flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
                  {searchError}
                </div>
              )}

              {searchResult && (
                <div className="mt-6 p-6 bg-gradient-to-br from-secondary/50 to-background rounded-xl border border-border animate-fade-in relative overflow-hidden group hover:shadow-md transition-all">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users className="w-24 h-24" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Full Name</p>
                      <p className="font-bold text-lg">{searchResult.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">CNIC Number</p>
                      <p className="font-mono font-medium text-lg tracking-wide">{searchResult.cnic}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Contact</p>
                      <p className="font-medium">{searchResult.phone}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Status</p>
                      <Badge className={`uppercase tracking-widest ${statusColors[searchResult.status]}`}>
                        {searchResult.status}
                      </Badge>
                    </div>
                  </div>

                  {(searchResult.tokenNumber || searchResult.pickupDate) && (
                    <div className="mt-6 pt-6 border-t border-border/50 grid grid-cols-1 md:grid-cols-2 gap-6">
                      {searchResult.tokenNumber && (
                        <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                          <p className="text-sm text-primary font-medium mb-1">Token Number</p>
                          <p className="text-2xl font-bold text-primary">{searchResult.tokenNumber}</p>
                        </div>
                      )}
                      {searchResult.pickupDate && (
                        <div className="bg-accent/5 p-4 rounded-lg border border-accent/10">
                          <p className="text-sm text-accent-foreground/80 font-medium mb-1">Scheduled Pickup</p>
                          <p className="font-semibold">{searchResult.pickupDate} <span className="text-muted-foreground mx-1">•</span> {searchResult.pickupTime}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Distribution Centers List */}
        <div className="lg:col-span-1">
          <Card className="h-full border-none shadow-lg flex flex-col bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-accent" /> Centers</span>
                <Badge variant="outline" className="ml-auto">{centers.length} Active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="space-y-3">
                {centers.map((center) => (
                  <div
                    key={center.id}
                    className="group p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all duration-300 cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{center.name}</h3>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{center.address}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-medium`}>
                        Capacity: {center.capacity}
                      </span>
                      <span className="text-success font-medium">Open</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Helper component for uniform stats cards
const StatsCard = ({ title, value, icon: Icon, color, trend }: { title: string, value: string | number, icon: any, color: 'primary' | 'success' | 'warning' | 'accent', trend?: string }) => {
  const colorMap = {
    primary: 'text-primary bg-primary/10 border-primary/20',
    success: 'text-success bg-success/10 border-success/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
    accent: 'text-accent-foreground bg-accent/20 border-accent/20'
  };

  const gradientMap = {
    primary: 'from-primary/5 to-transparent',
    success: 'from-success/5 to-transparent',
    warning: 'from-warning/5 to-transparent',
    accent: 'from-accent/5 to-transparent'
  };

  return (
    <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientMap[color]} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <CardContent className="p-6 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${colorMap[color]} group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-6 h-6" />
          </div>
          {trend && <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-secondary/80 backdrop-blur-sm px-2 py-1 rounded-full">{trend}</span>}
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-3xl font-bold mt-1 text-foreground tracking-tight">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
};

export default Dashboard;
