import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Smartphone, Shield, Clock, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useArkangelStore } from "@/store/useArkangelStore";
import AddChildDialog from "@/components/AddChildDialog";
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

const Children = () => {
  const { children, devices, rules, deleteChild, refreshChildren } = useArkangelStore();
  // Garante que os dados sejam carregados do backend ao montar a tela
  useEffect(() => {
    refreshChildren();
  }, [refreshChildren]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [childToDelete, setChildToDelete] = useState<string | null>(null);

  const handleDelete = (childId: string, childName: string) => {
    setChildToDelete(childId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (childToDelete) {
      const child = children.find(c => c.id === childToDelete);
      deleteChild(childToDelete);
      toast.success(`${child?.name} has been removed`);
      setDeleteDialogOpen(false);
      setChildToDelete(null);
    }
  };

  const getChildDeviceCount = (childId: string) => {
    return devices.filter(d => d.child_id === childId).length;
  };

  const getChildRuleCount = (childId: string) => {
    return rules.filter(r => r.appliedTo.includes(childId) && r.enabled).length;
  };

  const formatScreenTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Função para calcular idade a partir da data de nascimento
  const getAge = (birthDate?: string) => {
    // if (!birthDate) return '-';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Children</h1>
            <p className="text-muted-foreground">Manage profiles and protection settings</p>
          </div>
          <Button className="shadow-soft" onClick={() => setShowAddDialog(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Child
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(Array.isArray(children) ? children : []).map((child) => (
            <Card key={child.id} className="shadow-card hover:shadow-elevated transition-all">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80">
                      <AvatarFallback className="text-primary-foreground font-semibold">
                        {child.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{child.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {typeof child.age === 'number' && !isNaN(child.age)
                          ? `${child.age} years old`
                          : (getAge(child.birthDate) && !isNaN(getAge(child.birthDate))
                              ? `${getAge(child.birthDate)} years old`
                              : '-')}
                      </p>
                    </div>
                  </div>
                  <Badge variant={child.status === "warning" ? "warning" : "success"}>
                    {child.status === "warning" ? "Alert" : "Active"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-lg bg-muted">
                    <Smartphone className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xl font-semibold text-foreground">{getChildDeviceCount(child.id)}</p>
                    <p className="text-xs text-muted-foreground">Devices</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted">
                    <Shield className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xl font-semibold text-foreground">{getChildRuleCount(child.id)}</p>
                    <p className="text-xs text-muted-foreground">Rules</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted">
                    <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xl font-semibold text-foreground">{formatScreenTime(child.screenTimeToday ?? 0)}</p>
                    <p className="text-xs text-muted-foreground">Today</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    View Details
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={() => handleDelete(child.id, child.name)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <AddChildDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this child's profile and all associated devices.
                This action cannot be undone.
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

export default Children;
