import { useEffect, useState } from "react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TimetableGrid } from "@/components/timetable/timetable-grid";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, DownloadIcon, EyeIcon, CheckCircleIcon, XCircleIcon, SendIcon } from "lucide-react";

export default function Timetables() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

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

  // Fetch schedules
  const { data: schedules, isLoading: schedulesLoading } = useQuery({
    queryKey: ["/api/schedules"],
    retry: false,
  });

  // Submit for approval mutation
  const submitForApprovalMutation = useMutation({
    mutationFn: async (data: { id: string; comments?: string }) => {
      await apiRequest("PUT", `/api/schedules/${data.id}/submit`, { comments: data.comments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedules"] });
      toast({
        title: "Success",
        description: "Schedule submitted for approval successfully",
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
        description: "Failed to submit schedule for approval",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'pending_approval':
        return <Badge variant="outline" className="bg-amber-100 text-amber-800">Pending Approval</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'active':
        return <Badge variant="default" className="bg-green-600">Active</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getOptimizationBadge = (score: number) => {
    if (score >= 9) return <Badge variant="outline" className="bg-green-100 text-green-800">Optimal</Badge>;
    if (score >= 7) return <Badge variant="outline" className="bg-blue-100 text-blue-800">Good</Badge>;
    return <Badge variant="outline" className="bg-amber-100 text-amber-800">Alternative</Badge>;
  };

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Generated Timetables"
          subtitle="Review and compare different schedule options"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="timetables-content">
          {/* Timetable Options Grid */}
          {schedulesLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded mb-4"></div>
                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((j) => (
                        <div key={j} className="flex justify-between">
                          <div className="h-4 bg-muted rounded w-1/2"></div>
                          <div className="h-4 bg-muted rounded w-1/4"></div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex space-x-2">
                      <div className="h-8 bg-muted rounded flex-1"></div>
                      <div className="h-8 bg-muted rounded w-16"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : schedules && schedules.length > 0 ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {schedules.slice(0, 3).map((schedule: any, index: number) => (
                  <Card 
                    key={schedule.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => {
                      setSelectedSchedule(schedule);
                      setShowDetailDialog(true);
                    }}
                    data-testid={`card-schedule-${schedule.id}`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-foreground">
                          Option {String.fromCharCode(65 + index)}
                        </h3>
                        <div className="flex gap-2">
                          {getStatusBadge(schedule.status)}
                          {schedule.optimizationScore && getOptimizationBadge(parseFloat(schedule.optimizationScore))}
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Room Utilization:</span>
                          <span className="font-medium text-foreground">
                            {schedule.roomUtilization || 0}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Faculty Load Balance:</span>
                          <span className="font-medium text-foreground">
                            {schedule.facultyLoadBalance || 0}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Conflicts:</span>
                          <span className="font-medium text-foreground">
                            {schedule.conflictCount || 0}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Optimization Score:</span>
                          <span className={`font-medium ${
                            parseFloat(schedule.optimizationScore || 0) >= 9 ? 'text-green-600' :
                            parseFloat(schedule.optimizationScore || 0) >= 7 ? 'text-blue-600' :
                            'text-amber-600'
                          }`}>
                            {schedule.optimizationScore || 0}/10
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex space-x-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSchedule(schedule);
                            setShowDetailDialog(true);
                          }}
                          data-testid={`button-view-details-${schedule.id}`}
                        >
                          View Details
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            // TODO: Implement export functionality
                            toast({
                              title: "Export",
                              description: "Export functionality will be implemented soon",
                            });
                          }}
                          data-testid={`button-export-${schedule.id}`}
                        >
                          Export
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Detailed View */}
              {schedules.length > 0 && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Detailed Schedule View</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {schedules[0]?.name || 'Generated Schedule'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Select defaultValue={schedules[0]?.id}>
                        <SelectTrigger className="w-64" data-testid="select-schedule">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {schedules.map((schedule: any, index: number) => (
                            <SelectItem key={schedule.id} value={schedule.id}>
                              Option {String.fromCharCode(65 + index)} - {schedule.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="outline"
                        data-testid="button-export-pdf"
                      >
                        <DownloadIcon className="h-4 w-4 mr-2" />
                        Export PDF
                      </Button>
                      {schedules[0]?.status === 'draft' && (
                        <Button 
                          onClick={() => submitForApprovalMutation.mutate({ 
                            id: schedules[0].id,
                            comments: "Schedule ready for review" 
                          })}
                          disabled={submitForApprovalMutation.isPending}
                          data-testid="button-submit-approval"
                        >
                          <SendIcon className="h-4 w-4 mr-2" />
                          Submit for Approval
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <TimetableGrid schedule={schedules[0]} />
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <CalendarIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No Timetables Generated</h3>
              <p className="text-muted-foreground mb-4">Generate your first optimized schedule to get started.</p>
              <Button 
                onClick={() => window.location.href = '/generate'}
                data-testid="button-generate-first-timetable"
              >
                Generate Schedule
              </Button>
            </div>
          )}

          {/* Schedule Detail Dialog */}
          <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedSchedule?.name || 'Schedule Details'}
                </DialogTitle>
              </DialogHeader>
              {selectedSchedule && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      {getStatusBadge(selectedSchedule.status)}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Optimization Score</p>
                      <p className="font-medium">{selectedSchedule.optimizationScore || 0}/10</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Room Utilization</p>
                      <p className="font-medium">{selectedSchedule.roomUtilization || 0}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Conflicts</p>
                      <p className="font-medium">{selectedSchedule.conflictCount || 0}</p>
                    </div>
                  </div>
                  <TimetableGrid schedule={selectedSchedule} />
                </div>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
