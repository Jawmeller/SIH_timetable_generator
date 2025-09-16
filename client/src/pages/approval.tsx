import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { CheckCircleIcon, XCircleIcon, EyeIcon, DownloadIcon, ClockIcon, MessageSquareIcon } from "lucide-react";

export default function Approval() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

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

  // Fetch pending approvals
  const { data: pendingSchedules, isLoading: pendingLoading } = useQuery({
    queryKey: ["/api/schedules", { status: "pending_approval" }],
    queryFn: async () => {
      const response = await fetch("/api/schedules?status=pending_approval", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch pending schedules");
      return response.json();
    },
    retry: false,
  });

  // Fetch recent processed schedules
  const { data: recentSchedules, isLoading: recentLoading } = useQuery({
    queryKey: ["/api/schedules", { status: "processed" }],
    queryFn: async () => {
      const response = await fetch("/api/schedules", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch schedules");
      const allSchedules = await response.json();
      return allSchedules.filter((s: any) => 
        ['approved', 'rejected'].includes(s.status)
      ).slice(0, 5);
    },
    retry: false,
  });

  // Approve schedule mutation
  const approveScheduleMutation = useMutation({
    mutationFn: async (data: { id: string; comments?: string }) => {
      await apiRequest("PUT", `/api/schedules/${data.id}/approve`, { comments: data.comments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedules"] });
      toast({
        title: "Success",
        description: "Schedule approved successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to approve schedule",
        variant: "destructive",
      });
    },
  });

  // Reject schedule mutation
  const rejectScheduleMutation = useMutation({
    mutationFn: async (data: { id: string; rejectionReason: string }) => {
      await apiRequest("PUT", `/api/schedules/${data.id}/reject`, { rejectionReason: data.rejectionReason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedules"] });
      toast({
        title: "Success",
        description: "Schedule rejected successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to reject schedule",
        variant: "destructive",
      });
    },
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Approval Workflow"
          subtitle="Review and approve submitted schedules"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="approval-content">
          <div className="space-y-6">
            
            {/* Pending Approvals */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Pending Approvals</h2>
              
              {pendingLoading ? (
                <div className="space-y-6">
                  {[1, 2].map((i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-6 bg-muted rounded mb-4"></div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          {[1, 2, 3, 4].map((j) => (
                            <div key={j}>
                              <div className="h-4 bg-muted rounded mb-2"></div>
                              <div className="h-4 bg-muted rounded w-3/4"></div>
                            </div>
                          ))}
                        </div>
                        <div className="h-16 bg-muted rounded mb-4"></div>
                        <div className="flex justify-between">
                          <div className="flex space-x-2">
                            <div className="h-8 bg-muted rounded w-20"></div>
                            <div className="h-8 bg-muted rounded w-20"></div>
                          </div>
                          <div className="flex space-x-2">
                            <div className="h-8 bg-muted rounded w-24"></div>
                            <div className="h-8 bg-muted rounded w-16"></div>
                            <div className="h-8 bg-muted rounded w-16"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : pendingSchedules && pendingSchedules.length > 0 ? (
                <div className="space-y-6">
                  {pendingSchedules.map((schedule: any) => (
                    <Card key={schedule.id} data-testid={`card-pending-${schedule.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <h3 className="text-lg font-semibold text-foreground">{schedule.name}</h3>
                              <Badge variant="outline" className="bg-amber-100 text-amber-800">
                                Pending Review
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Submitted by</p>
                                <p className="font-medium text-foreground">System Generated</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Submitted on</p>
                                <p className="font-medium text-foreground">
                                  {schedule.submittedAt ? formatDate(schedule.submittedAt) : 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Optimization Score</p>
                                <p className="font-medium text-green-600">
                                  {schedule.optimizationScore || 0}/10
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Conflicts</p>
                                <p className="font-medium text-foreground">{schedule.conflictCount || 0}</p>
                              </div>
                            </div>
                            
                            {schedule.comments && (
                              <div className="bg-muted p-4 rounded-lg mb-4">
                                <p className="text-sm text-muted-foreground mb-2">Comments from submitter:</p>
                                <p className="text-sm text-foreground">{schedule.comments}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-border">
                          <div className="flex items-center space-x-4">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost"
                                  data-testid={`button-view-details-${schedule.id}`}
                                >
                                  <EyeIcon className="h-4 w-4 mr-2" />
                                  View Details
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>{schedule.name}</DialogTitle>
                                </DialogHeader>
                                <TimetableGrid schedule={schedule} />
                              </DialogContent>
                            </Dialog>
                            
                            <Button 
                              variant="ghost"
                              data-testid={`button-download-${schedule.id}`}
                            >
                              <DownloadIcon className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="outline"
                                  data-testid={`button-request-changes-${schedule.id}`}
                                >
                                  <MessageSquareIcon className="h-4 w-4 mr-2" />
                                  Request Changes
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Request Changes</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Textarea 
                                    placeholder="Please provide details about the required changes..."
                                    className="min-h-[100px]"
                                  />
                                  <div className="flex justify-end space-x-2">
                                    <Button variant="outline">Cancel</Button>
                                    <Button>Send Request</Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="destructive"
                                  data-testid={`button-reject-${schedule.id}`}
                                >
                                  <XCircleIcon className="h-4 w-4 mr-2" />
                                  Reject
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Reject Schedule</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Textarea 
                                    placeholder="Please provide reason for rejection..."
                                    className="min-h-[100px]"
                                    id={`reject-reason-${schedule.id}`}
                                  />
                                  <div className="flex justify-end space-x-2">
                                    <Button variant="outline">Cancel</Button>
                                    <Button 
                                      variant="destructive"
                                      onClick={() => {
                                        const textarea = document.getElementById(`reject-reason-${schedule.id}`) as HTMLTextAreaElement;
                                        const reason = textarea?.value || "No reason provided";
                                        rejectScheduleMutation.mutate({ 
                                          id: schedule.id, 
                                          rejectionReason: reason 
                                        });
                                      }}
                                      disabled={rejectScheduleMutation.isPending}
                                    >
                                      Reject Schedule
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            
                            <Button 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => approveScheduleMutation.mutate({ 
                                id: schedule.id,
                                comments: "Schedule approved after review" 
                              })}
                              disabled={approveScheduleMutation.isPending}
                              data-testid={`button-approve-${schedule.id}`}
                            >
                              <CheckCircleIcon className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <ClockIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No Pending Approvals</h3>
                    <p className="text-muted-foreground">All submitted schedules have been processed.</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recently Processed */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Recently Processed</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 border border-border rounded-lg animate-pulse">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-muted rounded-full"></div>
                            <div>
                              <div className="h-4 bg-muted rounded w-48 mb-2"></div>
                              <div className="h-3 bg-muted rounded w-32"></div>
                            </div>
                          </div>
                          <div className="w-20 h-6 bg-muted rounded"></div>
                        </div>
                      ))}
                    </div>
                  ) : recentSchedules && recentSchedules.length > 0 ? (
                    <div className="space-y-4">
                      {recentSchedules.map((schedule: any) => (
                        <div 
                          key={schedule.id} 
                          className="flex items-center justify-between p-4 border border-border rounded-lg"
                          data-testid={`item-recent-${schedule.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              schedule.status === 'approved' 
                                ? 'bg-green-100' 
                                : 'bg-red-100'
                            }`}>
                              {schedule.status === 'approved' ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-600" />
                              ) : (
                                <XCircleIcon className="h-5 w-5 text-red-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{schedule.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {schedule.status === 'approved' ? 'Approved' : 'Rejected'} • {' '}
                                {schedule.approvedAt ? formatDate(schedule.approvedAt) : 
                                 schedule.updatedAt ? formatDate(schedule.updatedAt) : 'Recently'}
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={schedule.status === 'approved' ? 'default' : 'destructive'}
                            className={
                              schedule.status === 'approved' 
                                ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                                : 'bg-red-100 text-red-800 hover:bg-red-100'
                            }
                          >
                            {schedule.status === 'approved' ? 'Approved' : 'Rejected'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ClockIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No recent activity found.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
