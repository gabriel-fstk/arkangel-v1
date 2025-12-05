import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useArkangelStore } from "@/store/useArkangelStore";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddDeviceDialog = ({ open, onOpenChange }: AddDeviceDialogProps) => {
  const { addDevice, children } = useArkangelStore();
  const safeChildren = Array.isArray(children) ? children : [];
  const [formData, setFormData] = useState({
    name: "",
    type: "smartphone" as "smartphone" | "tablet" | "desktop",
    ownerId: "",
    ip: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.ownerId || !formData.ip) {
      toast.error("Please fill in all fields");
      return;
    }
    const hasBattery = formData.type === 'smartphone' || formData.type === 'tablet';
    console.log('Device to add:', formData);
    console.log('Safe children:', safeChildren);
    addDevice({
      name: formData.name,
      type: formData.type,
      child_id: formData.ownerId,
      status: 'online',
      battery: hasBattery ? 100 : null,
      last_seen: new Date().toISOString(),
      ip_address: formData.ip,
    });
    toast.success(`${formData.name} added successfully!`);
    setFormData({ name: "", type: "smartphone", ownerId: "", ip: "" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add New Device
          </DialogTitle>
          <DialogDescription>
            Register a new device to monitor and protect.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="deviceName">Device Name</Label>
            <Input
              id="deviceName"
              placeholder="e.g., Emma's iPhone"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deviceType">Device Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: any) => setFormData({ ...formData, type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="smartphone">Smartphone</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
                <SelectItem value="desktop">Desktop/Laptop</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="owner">Owner</Label>
            <Select
              value={formData.ownerId}
              onValueChange={(value) => setFormData({ ...formData, ownerId: value })}
              disabled={safeChildren.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder={safeChildren.length === 0 ? "No children available" : "Select child"} />
              </SelectTrigger>
              <SelectContent>
                {safeChildren.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ip">IP Address</Label>
            <Input
              id="ip"
              placeholder="192.168.1.100"
              value={formData.ip}
              onChange={(e) => setFormData({ ...formData, ip: e.target.value })}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Device</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDeviceDialog;
