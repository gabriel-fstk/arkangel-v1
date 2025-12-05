import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useArkangelStore } from "@/store/useArkangelStore";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";

interface AddChildDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddChildDialog = ({ open, onOpenChange }: AddChildDialogProps) => {
  const addChild = useArkangelStore((state) => state.addChild);
  const refreshChildren = useArkangelStore((state) => state.refreshChildren);
  const [formData, setFormData] = useState({
    name: "",
    birthDate: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.birthDate) {
      toast.error("Please fill in all fields");
      return;
    }
    const birthDate = new Date(formData.birthDate);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const nameParts = formData.name.trim().split(' ');
    const initials = nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : formData.name.substring(0, 2).toUpperCase();
    await addChild({
      name: formData.name,
      age,
      birthDate: formData.birthDate,
      devices: [],
      activeRules: [],
      screenTimeToday: 0,
      status: 'active',
      initials,
    });
    await refreshChildren();
    toast.success(`${formData.name} added successfully!`);
    setFormData({ name: "", birthDate: "" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Add New Child
          </DialogTitle>
          <DialogDescription>
            Create a new child profile to start monitoring their device activity.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter child's full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="birthDate">Date of Birth</Label>
            <Input
              id="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Child</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddChildDialog;
