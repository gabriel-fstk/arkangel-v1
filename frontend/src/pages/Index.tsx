import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, Clock, Smartphone } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("arkangel_auth") === "true";
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center space-y-6 mb-20">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-3xl shadow-elevated mb-6">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground">
            Arkangel
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Advanced parental control and monitoring system for the digital age
          </p>
          <div className="flex gap-4 justify-center mt-8">
            <Button size="lg" onClick={() => navigate("/login")} className="shadow-soft">
              <Lock className="w-4 h-4 mr-2" />
              Access Dashboard
            </Button>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          <div className="bg-card p-6 rounded-xl shadow-card border border-border">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <Eye className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Real-time Monitoring</h3>
            <p className="text-muted-foreground">Track internet activity and app usage across all devices</p>
          </div>
          
          <div className="bg-card p-6 rounded-xl shadow-card border border-border">
            <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Content Filtering</h3>
            <p className="text-muted-foreground">Automatically block inappropriate content and websites</p>
          </div>
          
          <div className="bg-card p-6 rounded-xl shadow-card border border-border">
            <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Time Management</h3>
            <p className="text-muted-foreground">Set screen time limits and schedule restrictions</p>
          </div>
          
          <div className="bg-card p-6 rounded-xl shadow-card border border-border">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Multi-Device Support</h3>
            <p className="text-muted-foreground">Manage protection across phones, tablets, and computers</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
