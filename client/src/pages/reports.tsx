import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { DownloadIcon, TrendingUpIcon, BarChartIcon, PieChartIcon, CalendarIcon, UsersIcon, BuildingIcon, ClockIcon } from "lucide-react";

export default function Reports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch dashboard stats for reports
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const { data: schedules } = useQuery({
    queryKey: ["/api/schedules"],
    retry: false,
  });

  const { data: departments } = useQuery({
    queryKey: ["/api/departments"],
    retry: false,
  });

  const { data: classrooms } = useQuery({
    queryKey: ["/api/classrooms"],
    retry: false,
  });

  const { data: faculty } = useQuery({
    queryKey: ["/api/faculty"],
    retry: false,
  });

  // Mock data for charts (in a real app, this would come from the API)
  const roomUtilizationData = [
    { name: 'Mon', utilization: 85 },
    { name: 'Tue', utilization: 92 },
    { name: 'Wed', utilization: 78 },
    { name: 'Thu', utilization: 88 },
    { name: 'Fri', utilization: 95 },
  ];

  const departmentDistribution = departments?.map((dept: any, index: number) => ({
    name: dept.name,
    value: Math.floor(Math.random() * 100) + 50,
    color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5],
  })) || [];

  const schedulingTrends = [
    { month: 'Jan', schedules: 12, conflicts: 3 },
    { month: 'Feb', schedules: 15, conflicts: 2 },
    { month: 'Mar', schedules: 18, conflicts: 4 },
    { month: 'Apr', schedules: 14, conflicts: 1 },
    { month: 'May', schedules: 20, conflicts: 2 },
    { month: 'Jun', schedules: 16, conflicts: 1 },
  ];

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Reports & Analytics"
          subtitle="Analyze scheduling performance and institutional metrics"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="reports-content">
          <div className="space-y-6">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Schedules</p>
                      <p className="text-2xl font-bold text-foreground">
                        {schedules?.length || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <CalendarIcon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <TrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">+15%</span>
                    <span className="text-muted-foreground ml-2">this semester</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Faculty</p>
                      <p className="text-2xl font-bold text-foreground">
                        {faculty?.filter((f: any) => f.isActive).length || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <UsersIcon className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <TrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-green-500">+3</span>
                    <span className="text-muted-foreground ml-2">new this month</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Available Rooms</p>
                      <p className="text-2xl font-bold text-foreground">
                        {classrooms?.filter((c: any) => c.isActive).length || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                      <BuildingIcon className="h-6 w-6 text-amber-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <ClockIcon className="h-4 w-4 text-blue-500 mr-1" />
                    <span className="text-blue-500">87%</span>
                    <span className="text-muted-foreground ml-2">avg utilization</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="stat-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Departments</p>
                      <p className="text-2xl font-bold text-foreground">
                        {departments?.length || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <BarChartIcon className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-muted-foreground">All active</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Room Utilization Chart */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <BarChartIcon className="h-5 w-5" />
                    Room Utilization by Day
                  </CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-export-room-chart">
                    <DownloadIcon className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={roomUtilizationData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`${value}%`, 'Utilization']} />
                        <Bar dataKey="utilization" fill="hsl(var(--primary))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Department Distribution */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5" />
                    Schedule Distribution by Department
                  </CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-export-dept-chart">
                    <DownloadIcon className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={departmentDistribution}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={(entry) => entry.name}
                        >
                          {departmentDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Scheduling Trends */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUpIcon className="h-5 w-5" />
                    Scheduling Trends
                  </CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-export-trends-chart">
                    <DownloadIcon className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={schedulingTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="schedules" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          name="Schedules Generated"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="conflicts" 
                          stroke="hsl(var(--destructive))" 
                          strokeWidth={2}
                          name="Conflicts"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Average Optimization Score</span>
                        <span className="text-sm text-muted-foreground">8.7/10</span>
                      </div>
                      <Progress value={87} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Room Utilization Efficiency</span>
                        <span className="text-sm text-muted-foreground">
                          {stats?.roomUtilization || 0}%
                        </span>
                      </div>
                      <Progress value={stats?.roomUtilization || 0} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Faculty Load Balance</span>
                        <span className="text-sm text-muted-foreground">
                          {stats?.facultyLoad || 0}%
                        </span>
                      </div>
                      <Progress value={stats?.facultyLoad || 0} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Conflict Resolution Rate</span>
                        <span className="text-sm text-muted-foreground">
                          {stats?.conflictsResolved || 0}%
                        </span>
                      </div>
                      <Progress value={stats?.conflictsResolved || 0} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">↑12%</p>
                        <p className="text-xs text-muted-foreground">Efficiency Gain</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">-34%</p>
                        <p className="text-xs text-muted-foreground">Conflicts Reduced</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Schedule Performance */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Schedule Performance</CardTitle>
                <Button variant="outline" data-testid="button-export-performance">
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </CardHeader>
              <CardContent>
                {schedules && schedules.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Schedule Name</th>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Optimization Score</th>
                          <th className="text-left p-2">Room Utilization</th>
                          <th className="text-left p-2">Conflicts</th>
                          <th className="text-left p-2">Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedules.slice(0, 10).map((schedule: any) => (
                          <tr key={schedule.id} className="border-b hover:bg-muted/50">
                            <td className="p-2 font-medium">{schedule.name}</td>
                            <td className="p-2">
                              <Badge variant={
                                schedule.status === 'active' ? 'default' :
                                schedule.status === 'approved' ? 'outline' :
                                'secondary'
                              }>
                                {schedule.status}
                              </Badge>
                            </td>
                            <td className="p-2">
                              <span className={`font-medium ${
                                parseFloat(schedule.optimizationScore || 0) >= 8 ? 'text-green-600' :
                                parseFloat(schedule.optimizationScore || 0) >= 6 ? 'text-blue-600' :
                                'text-amber-600'
                              }`}>
                                {schedule.optimizationScore || 0}/10
                              </span>
                            </td>
                            <td className="p-2">{schedule.roomUtilization || 0}%</td>
                            <td className="p-2">
                              <span className={`${
                                (schedule.conflictCount || 0) === 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {schedule.conflictCount || 0}
                              </span>
                            </td>
                            <td className="p-2 text-muted-foreground">
                              {new Date(schedule.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BarChartIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No schedule data available for analysis.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
