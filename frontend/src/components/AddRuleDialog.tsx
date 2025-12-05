import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useArkangelStore } from "@/store/useArkangelStore";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface AddRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddRuleDialog = ({ open, onOpenChange }: AddRuleDialogProps) => {
  const { addRule, children } = useArkangelStore();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Content Filter" as "Content Filter" | "Time Limit" | "App Control",
    action: "BLOCK" as "BLOCK" | "ALLOW" | "WARN",
    pattern: "",
    appliedTo: [] as string[],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || formData.appliedTo.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    addRule({
      name: formData.name,
      description: formData.description,
      category: formData.category,
      action: formData.action,
      pattern: formData.pattern,
      appliedTo: formData.appliedTo,
      enabled: true,
    });

    toast.success(`Rule "${formData.name}" created successfully!`);
    setFormData({
      name: "",
      description: "",
      category: "Content Filter",
      action: "BLOCK",
      pattern: "",
      appliedTo: [],
    });
    onOpenChange(false);
  };

  const toggleChild = (childId: string) => {
    setFormData((prev) => ({
      ...prev,
      appliedTo: prev.appliedTo.includes(childId)
        ? prev.appliedTo.filter((id) => id !== childId)
        : [...prev.appliedTo, childId],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create New Rule
          </DialogTitle>
          <DialogDescription>
            Define protection rules to keep your children safe online.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ruleName">Rule Name</Label>
            <Input
              id="ruleName"
              placeholder="e.g., Block Gaming Websites"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe what this rule does"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value: any) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Content Filter">Content Filter</SelectItem>
                  <SelectItem value="Time Limit">Time Limit</SelectItem>
                  <SelectItem value="App Control">App Control</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="action">Action</Label>
              <Select
                value={formData.action}
                onValueChange={(value: any) => setFormData({ ...formData, action: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BLOCK">Block</SelectItem>
                  <SelectItem value="WARN">Warn</SelectItem>
                  <SelectItem value="ALLOW">Allow</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pattern">Domain Pattern (Optional)</Label>
            <Input
              id="pattern"
              placeholder="e.g., *.game.*, *.social-media.com"
              value={formData.pattern}
              onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Use wildcards (*) and comma-separated values
            </p>
          </div>

          <div className="space-y-3">
            <Label>Apply to Children</Label>
            <div className="space-y-2 border border-border rounded-lg p-4">
              {children.map((child) => (
                <div key={child.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`child-${child.id}`}
                    checked={formData.appliedTo.includes(child.id)}
                    onCheckedChange={() => toggleChild(child.id)}
                  />
                  <label
                    htmlFor={`child-${child.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {child.name} ({child.age} years old)
                  </label>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Rule</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddRuleDialog;
