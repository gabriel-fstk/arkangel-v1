import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Bell, Shield, Database, Globe } from "lucide-react";
import { useArkangelStore } from "@/store/useArkangelStore";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Settings = () => {
  const { settings, updateSettings, clearActivities } = useArkangelStore();
  const [proxyAddress, setProxyAddress] = useState(settings.proxyAddress);
  const [apiEndpoint, setApiEndpoint] = useState(settings.apiEndpoint);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const handleSaveNetwork = () => {
    updateSettings({ proxyAddress, apiEndpoint });
    toast.success('Network settings saved successfully!');
  };

  const handleClearData = () => {
    clearActivities();
    toast.success('All activity data has been cleared');
    setShowClearDialog(false);
  };
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Configure system preferences and notifications</p>
        </div>

        {/* Notifications */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </CardTitle>
            <CardDescription>Manage alert preferences and notification settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive alerts via email</p>
              </div>
              <Switch 
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => {
                  updateSettings({ emailNotifications: checked });
                  toast.success(checked ? 'Email notifications enabled' : 'Email notifications disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Content Block Alerts</Label>
                <p className="text-sm text-muted-foreground">Notify when content is blocked</p>
              </div>
              <Switch 
                checked={settings.contentBlockAlerts}
                onCheckedChange={(checked) => {
                  updateSettings({ contentBlockAlerts: checked });
                  toast.success(checked ? 'Block alerts enabled' : 'Block alerts disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Time Limit Warnings</Label>
                <p className="text-sm text-muted-foreground">Alert when screen time limits are reached</p>
              </div>
              <Switch 
                checked={settings.timeLimitWarnings}
                onCheckedChange={(checked) => {
                  updateSettings({ timeLimitWarnings: checked });
                  toast.success(checked ? 'Time limit warnings enabled' : 'Time limit warnings disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Daily Summary Report</Label>
                <p className="text-sm text-muted-foreground">Receive daily activity summary</p>
              </div>
              <Switch 
                checked={settings.dailySummary}
                onCheckedChange={(checked) => {
                  updateSettings({ dailySummary: checked });
                  toast.success(checked ? 'Daily summary enabled' : 'Daily summary disabled');
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Security
            </CardTitle>
            <CardDescription>Manage security settings and access control</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Button variant="outline" size="sm">Enable</Button>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Device Authorization</Label>
                <p className="text-sm text-muted-foreground">Require approval for new devices</p>
              </div>
              <Switch 
                checked={settings.deviceAuthorization}
                onCheckedChange={(checked) => {
                  updateSettings({ deviceAuthorization: checked });
                  toast.success(checked ? 'Device authorization enabled' : 'Device authorization disabled');
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Guardian PIN</Label>
              <div className="flex gap-2">
                <Input type="password" placeholder="Enter new PIN" className="max-w-xs" />
                <Button>Update</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data & Privacy */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Data & Privacy
            </CardTitle>
            <CardDescription>Control data collection and storage preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Activity Logging</Label>
                <p className="text-sm text-muted-foreground">Store detailed activity logs</p>
              </div>
              <Switch 
                checked={settings.activityLogging}
                onCheckedChange={(checked) => {
                  updateSettings({ activityLogging: checked });
                  toast.success(checked ? 'Activity logging enabled' : 'Activity logging disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Analytics</Label>
                <p className="text-sm text-muted-foreground">Help improve Arkangel with usage data</p>
              </div>
              <Switch 
                checked={settings.analytics}
                onCheckedChange={(checked) => {
                  updateSettings({ analytics: checked });
                  toast.success(checked ? 'Analytics enabled' : 'Analytics disabled');
                }}
              />
            </div>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => {
                  // Export functionality would go here
                  toast.info('Export functionality coming soon!');
                }}
              >
                <Database className="w-4 h-4 mr-2" />
                Export All Data
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-destructive hover:text-destructive"
                onClick={() => setShowClearDialog(true)}
              >
                <Database className="w-4 h-4 mr-2" />
                Delete All Activity Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Network */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Network Configuration
            </CardTitle>
            <CardDescription>Configure proxy and network settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Proxy Server Address</Label>
              <Input 
                placeholder="localhost:8888" 
                value={proxyAddress}
                onChange={(e) => setProxyAddress(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>API Endpoint</Label>
              <Input 
                placeholder="http://localhost:4000" 
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleSaveNetwork}>Save Network Settings</Button>
          </CardContent>
        </Card>

        <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete All Activity Data?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all activity logs and cannot be undone. Statistics and reports will be reset.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete All Data
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Settings;
