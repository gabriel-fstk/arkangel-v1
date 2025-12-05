import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Monitor, Tablet, Plus, Wifi, Battery, Trash2 } from "lucide-react";
import { useArkangelStore } from "@/store/useArkangelStore";
import AddDeviceDialog from "@/components/AddDeviceDialog";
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

const Devices = () => {
  const { devices, children, deleteDevice, refreshDevices } = useArkangelStore();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<string | null>(null);

  useEffect(() => {
    refreshDevices();
  }, [refreshDevices]);

  const handleDelete = (deviceId: string) => {
    setDeviceToDelete(deviceId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deviceToDelete) {
      const device = devices.find(d => d.id === deviceToDelete);
      deleteDevice(deviceToDelete);
      toast.success(`${device?.name} has been removed`);
      setDeleteDialogOpen(false);
      setDeviceToDelete(null);
    }
  };

  const getOwnerName = (ownerId: string) => {
    const owner = children.find(c => c.id === ownerId);
    return owner?.name || 'Unknown';
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case "smartphone":
        return Smartphone;
      case "tablet":
        return Tablet;
      case "desktop":
        return Monitor;
      default:
        return Smartphone;
    }
  };

  const getBatteryColor = (battery: number | null) => {
    if (!battery) return "";
    if (battery > 60) return "text-success";
    if (battery > 20) return "text-warning";
    return "text-destructive";
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Devices</h1>
            <p className="text-muted-foreground">Monitor and manage connected devices</p>
          </div>
          <Button className="shadow-soft" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Device
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(Array.isArray(devices) ? devices : []).map((device) => {
            const DeviceIcon = getDeviceIcon(device.type);
            return (
              <Card key={device.id} className="shadow-card hover:shadow-elevated transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl flex items-center justify-center">
                        <DeviceIcon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{device.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{getOwnerName(device.child_id)}</p>
                      </div>
                    </div>
                    <Badge variant={device.status === "online" ? "success" : "secondary"}>
                      <Wifi className="w-3 h-3 mr-1" />
                      {device.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Last Seen</p>
                      <p className="text-sm font-medium text-foreground">{device.last_seen ? new Date(device.last_seen).toLocaleString() : '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">IP Address</p>
                      <p className="text-sm font-medium text-foreground">{device.ip_address}</p>
                    </div>
                  </div>
                  
                  {device.battery !== null && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <div className="flex items-center gap-2">
                        <Battery className={`w-4 h-4 ${getBatteryColor(device.battery)}`} />
                        <span className="text-sm text-muted-foreground">Battery</span>
                      </div>
                      <span className={`text-sm font-semibold ${getBatteryColor(device.battery)}`}>
                        {device.battery}%
                      </span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      View Details
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleDelete(device.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
          );
          })}
        </div>

        <AddDeviceDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Device?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove the device from monitoring. You can add it back later if needed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Devices;
