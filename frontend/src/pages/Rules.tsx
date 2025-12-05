import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Filter, Globe, Clock, ShieldAlert, Trash2 } from "lucide-react";
import { useArkangelStore } from "@/store/useArkangelStore";
import AddRuleDialog from "@/components/AddRuleDialog";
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

const Rules = () => {
  const { rules, children, toggleRule, deleteRule, refreshRules } = useArkangelStore();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<string | null>(null);

  useEffect(() => {
      refreshRules();
    }, [refreshRules]);

  const handleToggle = (ruleId: string, currentState: boolean) => {
    toggleRule(ruleId);
    const rule = rules.find(r => r.id === ruleId);
    toast.success(`Rule "${rule?.name}" ${!currentState ? 'enabled' : 'disabled'}`);
  };

  const handleDelete = (ruleId: string) => {
    setRuleToDelete(ruleId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (ruleToDelete) {
      const rule = rules.find(r => r.id === ruleToDelete);
      deleteRule(ruleToDelete);
      toast.success(`Rule "${rule?.name}" has been deleted`);
      setDeleteDialogOpen(false);
      setRuleToDelete(null);
    }
  };

  const getIconForCategory = (category: string) => {
    switch (category) {
      case 'Content Filter':
        return ShieldAlert;
      case 'Time Limit':
        return Clock;
      case 'App Control':
        return Globe;
      default:
        return Filter;
    }
  };

  const getChildrenNames = (childIds: string[]) => {
    return childIds.map(id => children.find(c => c.id === id)?.name || 'Unknown').filter(Boolean);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Content Filter":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "Time Limit":
        return "bg-warning/10 text-warning border-warning/20";
      case "App Control":
        return "bg-primary/10 text-primary border-primary/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Rules & Filters</h1>
            <p className="text-muted-foreground">Configure protection rules for your family</p>
          </div>
          <Button className="shadow-soft" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Rule
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Rules</CardTitle>
              <Filter className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{rules.filter(r => r.enabled).length}</div>
              <p className="text-xs text-muted-foreground mt-1">{rules.filter(r => !r.enabled).length} disabled</p>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Content Filters</CardTitle>
              <ShieldAlert className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
        {(Array.isArray(rules) ? rules : []).filter(r => r.category === 'Content Filter' && r.enabled).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Blocking active</p>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Time Limits</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
        {(Array.isArray(rules) ? rules : []).filter(r => r.category === 'Time Limit' && r.enabled).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Schedules active</p>
            </CardContent>
          </Card>
        </div>

        {/* Rules List */}
        <div className="space-y-4">
      {(Array.isArray(rules) ? rules : []).map((rule) => {
            const RuleIcon = getIconForCategory(rule.category);
            const childrenNames = getChildrenNames(rule.appliedTo);
            
            return (
              <Card key={rule.id} className="shadow-card hover:shadow-elevated transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl flex items-center justify-center mt-1">
                        <RuleIcon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{rule.name}</CardTitle>
                          <Badge className={getCategoryColor(rule.category)}>
                            {rule.category}
                          </Badge>
                        </div>
                        <CardDescription>{rule.description}</CardDescription>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground">Applied to:</span>
                          {childrenNames.map((childName, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {childName}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={rule.enabled}
                        onCheckedChange={() => handleToggle(rule.id, rule.enabled)}
                      />
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => handleDelete(rule.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        <AddRuleDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Rule?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this protection rule. Children will no longer be protected by this rule.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Rules;
