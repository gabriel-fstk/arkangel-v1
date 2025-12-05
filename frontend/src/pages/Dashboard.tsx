import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Smartphone, AlertTriangle, Clock, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useArkangelStore } from "@/store/useArkangelStore";
import { useMemo, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "@/lib/api";
import { toast } from "sonner";

const Dashboard = () => {
  const {
    children,
    devices,
    rules,
    activities,
    updateSettings,
    refreshChildren,
    refreshDevices,
    refreshRules,
    refreshActivities,
    getStats,
  } = useArkangelStore();
  const stats = getStats();

  // Buscar dados reais da API ao montar usando os métodos do store
  useEffect(() => {
    const fetchAll = async () => {
      try {
        await Promise.all([
          refreshChildren(),
          refreshDevices(),
          refreshRules(),
          refreshActivities(),
        ]);
      } catch (err) {
        toast.error("Erro ao carregar dados do backend");
      }
    };
    fetchAll();
  }, [refreshChildren, refreshDevices, refreshRules, refreshActivities]);
  const statsCards = [
    {
      title: "Protected Children",
      value: (stats.totalChildren ?? 0).toString(),
      icon: Users,
      change: "+0",
      variant: "default" as const,
    },
    {
      title: "Active Devices",
      value: (stats.activeDevices ?? 0).toString(),
      icon: Smartphone,
      change: `${stats.activeDevices ?? 0}/${stats.activeDevices ?? 0}`,
      variant: "default" as const,
    },
    {
      title: "Blocked Today",
      value: (stats.blockedToday ?? 0).toString(),
      icon: Shield,
      change: (stats.blockedToday ?? 0) > 20 ? "+High" : "Normal",
      variant: "success" as const,
    },
    {
      title: "Alerts",
      value: (stats.activeAlerts ?? 0).toString(),
      icon: AlertTriangle,
      change: `Last 24h`,
      variant: "warning" as const,
    },
  ];

  const chartData = useMemo(() => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);

      const dayActivities = activities.filter(a => {
        const activityDate = new Date(a.timestamp);
        return activityDate >= date && activityDate < nextDay;
      });

      last7Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        blocked: dayActivities.filter(a => a.type === 'blocked').length,
        warnings: dayActivities.filter(a => a.type === 'warning').length,
        allowed: dayActivities.filter(a => a.type === 'allowed').length,
      });
    }
    return last7Days;
  }, [activities]);

  const recentActivity = useMemo(() => {
    return activities.slice(0, 5).map(activity => {
      const child = children.find(c => c.id === activity.childId);
      const timeDiff = Date.now() - new Date(activity.timestamp).getTime();
      const minutes = Math.floor(timeDiff / 60000);
      const hours = Math.floor(minutes / 60);
      
      let timeAgo = 'just now';
      if (hours > 0) {
        timeAgo = `${hours} hour${hours > 1 ? 's' : ''} ago`;
      } else if (minutes > 0) {
        timeAgo = `${minutes} min ago`;
      }

      return {
        child: child?.name || 'Unknown',
        action: activity.action,
        domain: activity.domain,
        time: timeAgo,
        type: activity.type,
      };
    });
  }, [activities, children]);

  const getActivityColor = (type: string) => {
    switch (type) {
      case "blocked":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "warning":
        return "bg-warning/10 text-warning border-warning/20";
      case "allowed":
        return "bg-success/10 text-success border-success/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Monitor your family's online activity</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat) => (
            <Card key={stat.title} className="shadow-card hover:shadow-elevated transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                  <Badge variant={stat.variant} className="text-xs">
                    {stat.change}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Activity Chart */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Activity Trends (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="date" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem',
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="blocked" 
                  stackId="1"
                  stroke="hsl(var(--destructive))" 
                  fill="hsl(var(--destructive))"
                  fillOpacity={0.6}
                  name="Blocked"
                />
                <Area 
                  type="monotone" 
                  dataKey="warnings" 
                  stackId="1"
                  stroke="hsl(var(--warning))" 
                  fill="hsl(var(--warning))"
                  fillOpacity={0.6}
                  name="Warnings"
                />
                <Area 
                  type="monotone" 
                  dataKey="allowed" 
                  stackId="1"
                  stroke="hsl(var(--success))" 
                  fill="hsl(var(--success))"
                  fillOpacity={0.6}
                  name="Allowed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Badge className={getActivityColor(activity.type)}>
                      {activity.action}
                    </Badge>
                    <div>
                      <p className="font-medium text-foreground">{activity.child}</p>
                      <p className="text-sm text-muted-foreground">{activity.domain}</p>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Today's Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Requests</span>
                <span className="font-semibold text-foreground">1,247</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Blocked</span>
                <span className="font-semibold text-destructive">24 (1.9%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Allowed</span>
                <span className="font-semibold text-success">1,223 (98.1%)</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(() => {
                const recentAlerts = activities
                  .filter(a => (a.type === 'blocked' || a.type === 'warning') && 
                              new Date(a.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000))
                  .slice(0, 3);

                if (recentAlerts.length === 0) {
                  return (
                    <div className="p-3 rounded-lg bg-success/10 border border-success/20 text-center">
                      <p className="font-medium text-success">No Active Alerts</p>
                      <p className="text-sm text-muted-foreground mt-1">Everything is running smoothly</p>
                    </div>
                  );
                }

                return recentAlerts.map((alert, idx) => {
                  const child = children.find(c => c.id === alert.childId);
                  return (
                    <div 
                      key={idx}
                      className={`p-3 rounded-lg border ${
                        alert.type === 'blocked' 
                          ? 'bg-destructive/10 border-destructive/20' 
                          : 'bg-warning/10 border-warning/20'
                      }`}
                    >
                      <p className={`font-medium ${alert.type === 'blocked' ? 'text-destructive' : 'text-warning'}`}>
                        {alert.action}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {child?.name} - {alert.domain}
                      </p>
                    </div>
                  );
                });
              })()}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
