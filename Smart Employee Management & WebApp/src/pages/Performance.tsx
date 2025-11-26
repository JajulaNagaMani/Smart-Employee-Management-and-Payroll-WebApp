import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { Star, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PerformanceReview {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  rating: number;
  comments: string | null;
  created_at: string;
  employees: {
    full_name: string;
    designation: string;
  };
}

export default function Performance() {
  const { userRole, user } = useAuth();
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchPerformanceReviews();
  }, [userRole, user]);

  const fetchPerformanceReviews = async () => {
    let query = supabase
      .from("performance_reviews")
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
        description: "Failed to fetch performance reviews",
        variant: "destructive",
      });
    } else {
      setReviews(data as PerformanceReview[] || []);
    }
  };

  const getMonthName = (month: number) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return months[month - 1];
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-warning text-warning"
                : "text-muted-foreground"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Performance</h1>
            <p className="text-muted-foreground">Track employee performance and ratings</p>
          </div>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Performance Reviews</CardTitle>
            <CardDescription>Monthly performance ratings and feedback</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {(userRole === "admin" || userRole === "hr") && <TableHead>Employee</TableHead>}
                    <TableHead>Period</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Comments</TableHead>
                    {(userRole === "admin" || userRole === "hr") && <TableHead>Designation</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No performance reviews found
                      </TableCell>
                    </TableRow>
                  ) : (
                    reviews.map((review) => (
                      <TableRow key={review.id}>
                        {(userRole === "admin" || userRole === "hr") && (
                          <TableCell className="font-medium">{review.employees.full_name}</TableCell>
                        )}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            {getMonthName(review.month)} {review.year}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {renderStars(review.rating)}
                            <span className="text-sm font-medium text-foreground">
                              {review.rating}/5
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          {review.comments || <span className="text-muted-foreground">No comments</span>}
                        </TableCell>
                        {(userRole === "admin" || userRole === "hr") && (
                          <TableCell className="text-muted-foreground">{review.employees.designation}</TableCell>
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