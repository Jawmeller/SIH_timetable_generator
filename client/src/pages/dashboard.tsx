import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarIcon, EditIcon, FolderSync, PlusCircleIcon, UserPlusIcon, DoorOpenIcon, DownloadIcon } from "lucide-react";
import { Schedule } from "@shared/schema";

interface DashboardStats {
  activeSchedules: number;
  roomUtilization: number;
  facultyLoad: number;
  conflictsResolved: number;
}

export default function Dashboard() {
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

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const { data: schedules, isLoading: schedulesLoading } = useQuery<Schedule[]>({
    queryKey: ["/api/schedules"],
    retry: false,
  });

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Class Scheduling Dashboard"
          subtitle="Manage and optimize your institutional timetables"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="dashboard-content">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <StatsCard
              title="Active Schedules"
              value={stats?.activeSchedules || 0}
              change="+12%"
              changeType="positive"
              icon={CalendarIcon}
              iconColor="text-green-600"
              bgColor="bg-green-100"
              description="from last month"
              isLoading={statsLoading}
            />

            <StatsCard
              title="Room Utilization"
              value={`${stats?.roomUtilization || 0}%`}
              change="+5%"
              changeType="positive"
              icon={DoorOpenIcon}
              iconColor="text-blue-600"
              bgColor="bg-blue-100"
              description="improvement"
              isLoading={statsLoading}
            />

            <StatsCard
              title="Faculty Load"
              value={`${stats?.facultyLoad || 0}%`}
              change="Stable"
              changeType="neutral"
              icon={UserPlusIcon}
              iconColor="text-amber-600"
              bgColor="bg-amber-100"
              description="this week"
              isLoading={statsLoading}
            />

            <StatsCard
              title="Conflicts Resolved"
              value={`${stats?.conflictsResolved || 0}%`}
              change="+8%"
              changeType="positive"
              icon={CalendarIcon}
              iconColor="text-red-600"
              bgColor="bg-red-100"
              description="this semester"
              isLoading={statsLoading}
            />
          </div>

          {/* Recent Activity and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Schedule Activity</h3>
              <div className="space-y-4">
                {schedulesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center space-x-4 p-4 bg-accent rounded-lg animate-pulse">
                        <div className="w-10 h-10 bg-muted rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                        <div className="w-16 h-6 bg-muted rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : schedules && schedules.length > 0 ? (
                  schedules.slice(0, 3).map((schedule: any) => (
                    <div key={schedule.id} className="flex items-center space-x-4 p-4 bg-accent rounded-lg">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                        <CalendarIcon className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{schedule.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Generated • {new Date(schedule.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        schedule.status === 'approved' ? 'bg-green-100 text-green-800' :
                        schedule.status === 'pending_approval' ? 'bg-amber-100 text-amber-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {schedule.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No recent activity found.</p>
                    <p className="text-sm text-muted-foreground mt-2">Start by generating your first schedule.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-add-subject"
                  onClick={() => window.location.href = '/parameters'}
                >
                  <PlusCircleIcon className="h-4 w-4 mr-3 text-primary" />
                  Add New Subject
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-register-faculty"
                  onClick={() => window.location.href = '/parameters'}
                >
                  <UserPlusIcon className="h-4 w-4 mr-3 text-primary" />
                  Register Faculty
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-add-classroom"
                  onClick={() => window.location.href = '/parameters'}
                >
                  <DoorOpenIcon className="h-4 w-4 mr-3 text-primary" />
                  Add Classroom
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="button-export-schedule"
                  onClick={() => window.location.href = '/timetables'}
                >
                  <DownloadIcon className="h-4 w-4 mr-3 text-primary" />
                  Export Schedule
                </Button>
              </div>
            </div>
          </div>

          {/* Sample Timetable View */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Current Active Schedule</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline"
                  onClick={() => window.location.href = '/timetables'}
                  data-testid="button-full-view"
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Full View
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {schedulesLoading ? (
                <div className="w-full h-64 bg-muted rounded animate-pulse"></div>
              ) : schedules && schedules.length > 0 ? (
                <TimetableGrid 
                  schedule={schedules.find((s: any) => s.status === 'active') || schedules[0]}
                  compact={true}
                />
              ) : (
                <div className="text-center py-12">
                  <CalendarIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No Active Schedule</h3>
                  <p className="text-muted-foreground mb-4">Generate your first optimized timetable to get started.</p>
                  <Button 
                    onClick={() => window.location.href = '/generate'}
                    data-testid="button-generate-first"
                  >
                    Generate Schedule
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
