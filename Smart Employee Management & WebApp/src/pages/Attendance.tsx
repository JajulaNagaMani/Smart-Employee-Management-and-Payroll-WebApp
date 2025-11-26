import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface AttendanceRecord {
  id: string;
  employee_id: string;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: "present" | "absent" | "half_day";
  employees: {
    full_name: string;
    designation: string;
  };
}

export default function Attendance() {
  const { userRole, user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAttendance();
    if (userRole === "employee") {
      fetchCurrentEmployee();
    }
  }, [userRole, user]);

  const fetchCurrentEmployee = async () => {
    const { data } = await supabase
      .from("employees")
      .select("*")
      .eq("user_id", user?.id)
      .single();
    
    if (data) {
      setCurrentEmployee(data);
      checkTodayAttendance(data.id);
    }
  };

  const checkTodayAttendance = async (employeeId: string) => {
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase
      .from("attendance")
      .select("*")
      .eq("employee_id", employeeId)
      .eq("date", today)
      .single();
    
    setCheckedInToday(!!data);
  };

  const fetchAttendance = async () => {
    let query = supabase
      .from("attendance")
      .select(`
        *,
        employees (
          full_name,
          designation
        )
      `)
      .order("date", { ascending: false })
      .limit(50);

    if (userRole === "employee") {
      const { data: empData } = await supabase
        .from("employees")
        .select("id")
        .eq("user_id", user?.id)
        .single();
      
      if (empData) {
        query = query.eq("employee_id", empData.id);
      }
    }

    const { data, error } = await query;

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch attendance records",
        variant: "destructive",
      });
    } else {
      setAttendance(data as AttendanceRecord[] || []);
    }
  };

  const handleCheckIn = async () => {
    if (!currentEmployee) return;

    const today = new Date().toISOString().split("T")[0];
    const { error } = await supabase.from("attendance").insert([
      {
        employee_id: currentEmployee.id,
        date: today,
        check_in_time: new Date().toISOString(),
        status: "present",
      },
    ]);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Checked in successfully",
      });
      setCheckedInToday(true);
      fetchAttendance();
    }
  };

  const handleCheckOut = async () => {
    if (!currentEmployee) return;

    const today = new Date().toISOString().split("T")[0];
    const { error } = await supabase
      .from("attendance")
      .update({ check_out_time: new Date().toISOString() })
      .eq("employee_id", currentEmployee.id)
      .eq("date", today);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Checked out successfully",
      });
      fetchAttendance();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return <Badge variant="default" className="bg-success">Present</Badge>;
      case "absent":
        return <Badge variant="destructive">Absent</Badge>;
      case "half_day":
        return <Badge variant="secondary" className="bg-warning">Half Day</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Attendance</h1>
            <p className="text-muted-foreground">Track employee attendance and working hours</p>
          </div>
          {userRole === "employee" && (
            <div className="flex gap-2">
              <Button
                onClick={handleCheckIn}
                disabled={checkedInToday}
                variant={checkedInToday ? "secondary" : "default"}
              >
                <Clock className="mr-2 h-4 w-4" />
                {checkedInToday ? "Checked In" : "Check In"}
              </Button>
              <Button
                onClick={handleCheckOut}
                disabled={!checkedInToday}
                variant="outline"
              >
                Check Out
              </Button>
            </div>
          )}
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Attendance Records</CardTitle>
            <CardDescription>View recent attendance history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {(userRole === "admin" || userRole === "hr") && <TableHead>Employee</TableHead>}
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Status</TableHead>
                    {(userRole === "admin" || userRole === "hr") && <TableHead>Designation</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    attendance.map((record) => (
                      <TableRow key={record.id}>
                        {(userRole === "admin" || userRole === "hr") && (
                          <TableCell className="font-medium">{record.employees.full_name}</TableCell>
                        )}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {format(new Date(record.date), "MMM dd, yyyy")}
                          </div>
                        </TableCell>
                        <TableCell>
                          {record.check_in_time
                            ? format(new Date(record.check_in_time), "hh:mm a")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {record.check_out_time
                            ? format(new Date(record.check_out_time), "hh:mm a")
                            : "-"}
                        </TableCell>
                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                        {(userRole === "admin" || userRole === "hr") && (
                          <TableCell className="text-muted-foreground">{record.employees.designation}</TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}