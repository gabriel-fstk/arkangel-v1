import { useState, useMemo, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Shield, AlertTriangle, CheckCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useArkangelStore } from "@/store/useArkangelStore";
import { toast } from "sonner";

const Activity = () => {
  const { activities, children, devices, refreshActivities } = useArkangelStore();
  const safeActivities = Array.isArray(activities) ? activities : [];
  const safeChildren = Array.isArray(children) ? children : [];
  const safeDevices = Array.isArray(devices) ? devices : [];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChild, setSelectedChild] = useState("all-children");
  const [selectedAction, setSelectedAction] = useState("all-actions");

  useEffect(() => {
        refreshActivities();
      }, [refreshActivities]);

  const filteredActivities = useMemo(() => {
    return safeActivities.filter(activity => {
      const child = safeChildren.find(c => c.id === activity.childId);
      const device = safeDevices.find(d => d.id === activity.deviceId);
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        activity.domain.toLowerCase().includes(searchLower) ||
        activity.category.toLowerCase().includes(searchLower) ||
        (child?.name?.toLowerCase() || '').includes(searchLower);
      // Child filter
      const matchesChild = selectedChild === "all-children" || activity.childId === selectedChild;
      // Action filter
      const matchesAction = selectedAction === "all-actions" || activity.type === selectedAction;
      return matchesSearch && matchesChild && matchesAction;
    });
  }, [safeActivities, searchQuery, selectedChild, selectedAction, safeChildren, safeDevices]);

  const handleExport = () => {
    const csvContent = [
      ['Timestamp', 'Child', 'Device', 'Domain', 'Category', 'Action', 'Type'].join(','),
      ...filteredActivities.map(activity => {
        const child = children.find(c => c.id === activity.childId);
        const device = devices.find(d => d.id === activity.deviceId);
        return [
          new Date(activity.timestamp).toLocaleString(),
          child?.name || 'Unknown',
          device?.name || 'Unknown',
          activity.domain,
          activity.category,
          activity.action,
          activity.type
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arkangel-activity-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Activity log exported successfully!');
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "blocked":
        return <Shield className="w-4 h-4" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4" />;
      case "allowed":
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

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
          <h1 className="text-3xl font-bold text-foreground mb-2">Activity Log</h1>
          <p className="text-muted-foreground">Monitor all device activity and access requests</p>
        </div>

        {/* Filters */}
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search domains, categories..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select value={selectedChild} onValueChange={setSelectedChild}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Select child" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-children">All Children</SelectItem>
                  {safeChildren.map(child => (
                    <SelectItem key={child.id} value={child.id}>{child.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedAction} onValueChange={setSelectedAction}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Action type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-actions">All Actions</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="allowed">Allowed</SelectItem>
                  <SelectItem value="warning">Warnings</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2" onClick={handleExport}>
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Activity Table */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredActivities.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No activity found matching your filters</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredActivities.map((activity) => {
                  const child = safeChildren.find(c => c.id === activity.childId);
                  const device = safeDevices.find(d => d.id === activity.deviceId);
                  return (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <Badge className={getActivityColor(activity.type)}>
                          {getActivityIcon(activity.type)}
                          <span className="ml-1.5">{activity.action}</span>
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-foreground">{child?.name || 'Unknown'}</p>
                            <span className="text-muted-foreground">•</span>
                            <p className="text-sm text-muted-foreground">{device?.name || 'Unknown'}</p>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-sm text-foreground font-mono">{activity.domain}</p>
                            <Badge variant="secondary" className="text-xs">
                              {activity.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground whitespace-nowrap ml-4">
                        {new Date(activity.timestamp).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Activity;
