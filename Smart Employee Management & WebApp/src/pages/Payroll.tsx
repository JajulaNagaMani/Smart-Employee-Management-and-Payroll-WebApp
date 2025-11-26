import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PayrollRecord {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  base_salary: number;
  working_days: number;
  present_days: number;
  deductions: number;
  bonuses: number;
  net_salary: number;
  generated_at: string;
  employees: {
    full_name: string;
    designation: string;
  };
}

export default function Payroll() {
  const { userRole, user } = useAuth();
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchPayroll();
  }, [userRole, user]);

  const fetchPayroll = async () => {
    let query = supabase
      .from("payroll")
      .select(`
        *,
        employees (
          full_name,
          designation
        )
      `)
      .order("year", { ascending: false })
      .order("month", { ascending: false });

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
        description: "Failed to fetch payroll records",
        variant: "destructive",
      });
    } else {
      setPayroll(data as PayrollRecord[] || []);
    }
  };

  const getMonthName = (month: number) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return months[month - 1];
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Payroll</h1>
            <p className="text-muted-foreground">View salary records and payment history</p>
          </div>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Payroll Records</CardTitle>
            <CardDescription>Monthly salary disbursements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {(userRole === "admin" || userRole === "hr") && <TableHead>Employee</TableHead>}
                    <TableHead>Period</TableHead>
                    <TableHead>Base Salary</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Deductions</TableHead>
                    <TableHead>Bonuses</TableHead>
                    <TableHead className="text-right">Net Salary</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payroll.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No payroll records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    payroll.map((record) => (
                      <TableRow key={record.id}>
                        {(userRole === "admin" || userRole === "hr") && (
                          <TableCell className="font-medium">{record.employees.full_name}</TableCell>
                        )}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            {getMonthName(record.month)} {record.year}
                          </div>
                        </TableCell>
                        <TableCell>${record.base_salary.toLocaleString()}</TableCell>
                        <TableCell>
                          {record.present_days}/{record.working_days}
                        </TableCell>
                        <TableCell className="text-destructive">
                          ${record.deductions.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-success">
                          ${record.bonuses.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-bold text-foreground">
                          ${record.net_salary.toLocaleString()}
                        </TableCell>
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