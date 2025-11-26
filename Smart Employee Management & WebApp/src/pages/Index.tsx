import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Building2, Users, Calendar, DollarSign, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-subtle">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-primary shadow-elevated">
            <Building2 className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            Smart Employee Management
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Streamline your HR operations with our comprehensive employee management and payroll automation system
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" onClick={() => navigate("/auth")} className="group">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Employee Management</h3>
            <p className="text-muted-foreground">
              Complete employee lifecycle management with detailed profiles and role-based access control
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
              <Calendar className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Attendance Tracking</h3>
            <p className="text-muted-foreground">
              Real-time attendance monitoring with check-in/check-out functionality and comprehensive reports
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
              <DollarSign className="h-6 w-6 text-success" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Automated Payroll</h3>
            <p className="text-muted-foreground">
              Streamlined payroll processing with automatic calculations based on attendance and performance
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
              <TrendingUp className="h-6 w-6 text-warning" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Performance Reviews</h3>
            <p className="text-muted-foreground">
              Track and manage employee performance with structured review cycles and ratings
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
              <Calendar className="h-6 w-6 text-accent-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Leave Management</h3>
            <p className="text-muted-foreground">
              Efficient leave request workflow with approval system and balance tracking
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-card-foreground">Role-Based Access</h3>
            <p className="text-muted-foreground">
              Secure system with Admin, HR, and Employee roles with appropriate permissions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
