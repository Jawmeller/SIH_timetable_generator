import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useQuery, useMutation } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { WandIcon, ClockIcon, AlertCircleIcon } from "lucide-react";

export default function Generate() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [numberOfOptions, setNumberOfOptions] = useState("3");
  const [optimizationPreferences, setOptimizationPreferences] = useState({
    maximizeRoomUtilization: true,
    balanceFacultyWorkload: true,
    minimizeStudentTravelTime: false,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStatus, setGenerationStatus] = useState("");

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

  // Fetch data
  const { data: departments } = useQuery({
    queryKey: ["/api/departments"],
    retry: false,
  });

  const { data: academicYears } = useQuery({
    queryKey: ["/api/academic-years"],
    retry: false,
  });

  const { data: batches } = useQuery({
    queryKey: ["/api/batches"],
    enabled: !!selectedDepartment,
    retry: false,
  });

  // Generate schedules mutation
  const generateSchedulesMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/schedules/generate", data);
      return response.json();
    },
    onSuccess: (data) => {
      setIsGenerating(false);
      setGenerationProgress(100);
      setGenerationStatus("Generation completed successfully!");
      
      toast({
        title: "Success",
        description: "Schedules generated successfully! Check the Timetables section to review options.",
      });
      
      // Navigate to timetables after a short delay
      setTimeout(() => {
        window.location.href = "/timetables";
      }, 2000);
    },
    onError: (error) => {
      setIsGenerating(false);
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
        description: "Failed to generate schedules. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!selectedDepartment || !selectedSemester || !selectedAcademicYear || !selectedBatch) {
      toast({
        title: "Missing Information",
        description: "Please select all required fields before generating schedules.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setGenerationStatus("Initializing schedule generation...");

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        const increment = Math.random() * 15;
        const newProgress = Math.min(prev + increment, 95);
        
        // Update status based on progress
        if (newProgress < 30) {
          setGenerationStatus("Analyzing constraints...");
        } else if (newProgress < 60) {
          setGenerationStatus("Optimizing allocations...");
        } else if (newProgress < 90) {
          setGenerationStatus("Resolving conflicts...");
        } else {
          setGenerationStatus("Finalizing schedules...");
        }
        
        return newProgress;
      });
    }, 200);

    // Make the actual API call
    generateSchedulesMutation.mutate({
      departmentId: selectedDepartment,
      semesterNumber: parseInt(selectedSemester),
      academicYearId: selectedAcademicYear,
      batchId: selectedBatch,
      numberOfOptions: parseInt(numberOfOptions),
      optimizationPreferences,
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
          title="Generate Schedule"
          subtitle="Create optimized timetables using AI-powered scheduling algorithms"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="generate-content">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Generation Options */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <WandIcon className="h-5 w-5" />
                  Generation Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department/Program *</Label>
                    <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                      <SelectTrigger id="department" data-testid="select-department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments?.map((dept: any) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester *</Label>
                    <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                      <SelectTrigger id="semester" data-testid="select-semester">
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                          <SelectItem key={sem} value={sem.toString()}>
                            Semester {sem}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="academic-year">Academic Year *</Label>
                    <Select value={selectedAcademicYear} onValueChange={setSelectedAcademicYear}>
                      <SelectTrigger id="academic-year" data-testid="select-academic-year">
                        <SelectValue placeholder="Select academic year" />
                      </SelectTrigger>
                      <SelectContent>
                        {academicYears?.map((year: any) => (
                          <SelectItem key={year.id} value={year.id}>
                            {year.year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="batch">Student Batch *</Label>
                    <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                      <SelectTrigger id="batch" data-testid="select-batch">
                        <SelectValue placeholder="Select batch" />
                      </SelectTrigger>
                      <SelectContent>
                        {batches?.filter((batch: any) => 
                          batch.departmentId === selectedDepartment && 
                          batch.semesterNumber.toString() === selectedSemester
                        ).map((batch: any) => (
                          <SelectItem key={batch.id} value={batch.id}>
                            {batch.name} ({batch.strength} students)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="options">Number of Options</Label>
                    <Select value={numberOfOptions} onValueChange={setNumberOfOptions}>
                      <SelectTrigger id="options" data-testid="select-options">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 Options</SelectItem>
                        <SelectItem value="5">5 Options</SelectItem>
                        <SelectItem value="10">10 Options</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Optimization Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Optimization Preferences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">Maximize Room Utilization</h4>
                      <p className="text-sm text-muted-foreground">
                        Optimize for efficient use of available classrooms
                      </p>
                    </div>
                    <Switch
                      checked={optimizationPreferences.maximizeRoomUtilization}
                      onCheckedChange={(checked) =>
                        setOptimizationPreferences(prev => ({
                          ...prev,
                          maximizeRoomUtilization: checked
                        }))
                      }
                      data-testid="switch-room-utilization"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">Balance Faculty Workload</h4>
                      <p className="text-sm text-muted-foreground">
                        Ensure fair distribution of teaching hours
                      </p>
                    </div>
                    <Switch
                      checked={optimizationPreferences.balanceFacultyWorkload}
                      onCheckedChange={(checked) =>
                        setOptimizationPreferences(prev => ({
                          ...prev,
                          balanceFacultyWorkload: checked
                        }))
                      }
                      data-testid="switch-faculty-balance"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">Minimize Student Travel Time</h4>
                      <p className="text-sm text-muted-foreground">
                        Reduce walking time between consecutive classes
                      </p>
                    </div>
                    <Switch
                      checked={optimizationPreferences.minimizeStudentTravelTime}
                      onCheckedChange={(checked) =>
                        setOptimizationPreferences(prev => ({
                          ...prev,
                          minimizeStudentTravelTime: checked
                        }))
                      }
                      data-testid="switch-travel-time"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generate Button and Progress */}
            <Card>
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  {!isGenerating ? (
                    <>
                      <Button
                        size="lg"
                        onClick={handleGenerate}
                        disabled={generateSchedulesMutation.isPending}
                        data-testid="button-generate-schedules"
                        className="px-8 py-3 text-lg"
                      >
                        <WandIcon className="h-5 w-5 mr-2" />
                        Generate Optimized Schedules
                      </Button>
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <ClockIcon className="h-4 w-4" />
                        This process typically takes 2-5 minutes
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4" data-testid="generation-progress">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">{generationStatus}</span>
                          <Badge variant="outline">{Math.round(generationProgress)}%</Badge>
                        </div>
                        <Progress value={generationProgress} className="w-full" />
                      </div>
                      
                      {generationProgress >= 100 && (
                        <div className="flex items-center justify-center gap-2 text-green-600">
                          <AlertCircleIcon className="h-4 w-4" />
                          <span className="text-sm font-medium">Redirecting to timetables...</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
