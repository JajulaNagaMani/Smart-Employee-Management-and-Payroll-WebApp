import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Users, Calendar, FileText, DollarSign, TrendingUp, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  pendingLeaves: number;
  thisMonthPayroll: number;
  myAttendance?: number;
  myLeaves?: number;
  myRating?: number;
}

export default function Dashboard() {
  const { userRole, user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, [userRole, user]);

  const fetchDashboardStats = async () => {
    try {
      if (userRole === "admin" || userRole === "hr") {
        // Admin/HR Dashboard
        const [employees, attendance, leaves, payroll] = await Promise.all([
          supabase.from("employees").select("*", { count: "exact" }),
          supabase.from("attendance").select("*", { count: "exact" }).eq("date", new Date().toISOString().split("T")[0]).eq("status", "present"),
          supabase.from("leave_requests").select("*", { count: "exact" }).eq("status", "pending"),
          supabase.from("payroll").select("net_salary").eq("month", new Date().getMonth() + 1).eq("year", new Date().getFullYear()),
        ]);

        const totalPayroll = payroll.data?.reduce((sum, p) => sum + Number(p.net_salary), 0) || 0;

        setStats({
          totalEmployees: employees.count || 0,
          presentToday: attendance.count || 0,
          pendingLeaves: leaves.count || 0,
          thisMonthPayroll: totalPayroll,
        });
      } else {
        // Employee Dashboard
        const { data: employeeData } = await supabase
          .from("employees")
          .select("id")
          .eq("user_id", user?.id)
          .single();

        if (employeeData) {
          const [attendance, leaves, performance] = await Promise.all([
            supabase.from("attendance").select("*", { count: "exact" }).eq("employee_id", employeeData.id).eq("status", "present").gte("date", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0]),
            supabase.from("leave_requests").select("*", { count: "exact" }).eq("employee_id", employeeData.id).eq("status", "approved"),
            supabase.from("performance_reviews").select("rating").eq("employee_id", employeeData.id).order("created_at", { ascending: false }).limit(1).single(),
          ]);

          setStats({
            totalEmployees: 0,
            presentToday: 0,
            pendingLeaves: 0,
            thisMonthPayroll: 0,
            myAttendance: attendance.count || 0,
            myLeaves: leaves.count || 0,
            myRating: performance.data?.rating || 0,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const isAdminOrHR = userRole === "admin" || userRole === "hr";

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {isAdminOrHR ? "Dashboard Overview" : "My Dashboard"}
          </h1>
          <p className="text-muted-foreground">
            {isAdminOrHR ? "Monitor your organization's key metrics" : "View your work summary and updates"}
          </p>
        </div>

        {isAdminOrHR ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Employees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats?.totalEmployees || 0}</div>
                <p className="text-xs text-muted-foreground">Active workforce</p>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Present Today</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">{stats?.presentToday || 0}</div>
                <p className="text-xs text-muted-foreground">Employees checked in</p>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Leaves</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning">{stats?.pendingLeaves || 0}</div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">This Month Payroll</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  ${stats?.thisMonthPayroll.toLocaleString() || 0}
                </div>
                <p className="text-xs text-muted-foreground">Total disbursement</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">My Attendance</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats?.myAttendance || 0} days</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Leave Balance</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{20 - (stats?.myLeaves || 0)} days</div>
                <p className="text-xs text-muted-foreground">Available leaves</p>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Performance</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {stats?.myRating ? `${stats.myRating}/5` : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground">Latest rating</p>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              Use the navigation menu to access different sections of the system.
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}