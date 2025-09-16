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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SubjectForm } from "@/components/forms/subject-form";
import { ParameterForm } from "@/components/forms/parameter-form";
import { PlusIcon, EditIcon, TrashIcon, BuildingIcon, UsersIcon, BookOpenIcon, SettingsIcon } from "lucide-react";

export default function Parameters() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("basic");
  const [showSubjectDialog, setShowSubjectDialog] = useState(false);
  const [showClassroomDialog, setShowClassroomDialog] = useState(false);
  const [showFacultyDialog, setShowFacultyDialog] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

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
  const { data: departments, isLoading: departmentsLoading } = useQuery({
    queryKey: ["/api/departments"],
    retry: false,
  });

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ["/api/subjects"],
    retry: false,
  });

  const { data: classrooms, isLoading: classroomsLoading } = useQuery({
    queryKey: ["/api/classrooms"],
    retry: false,
  });

  const { data: faculty, isLoading: facultyLoading } = useQuery({
    queryKey: ["/api/faculty"],
    retry: false,
  });

  const { data: academicYears } = useQuery({
    queryKey: ["/api/academic-years"],
    retry: false,
  });

  // Mutations
  const deleteSubjectMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({
        title: "Success",
        description: "Subject deleted successfully",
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
        description: "Failed to delete subject",
        variant: "destructive",
      });
    },
  });

  const deleteClassroomMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/classrooms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classrooms"] });
      toast({
        title: "Success",
        description: "Classroom deleted successfully",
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
        description: "Failed to delete classroom",
        variant: "destructive",
      });
    },
  });

  const deleteFacultyMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/faculty/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/faculty"] });
      toast({
        title: "Success",
        description: "Faculty member deleted successfully",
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
        description: "Failed to delete faculty member",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Scheduling Parameters"
          subtitle="Configure the parameters used for generating optimized timetables"
        />
        
        <main className="flex-1 overflow-y-auto p-6" data-testid="parameters-content">
          <div className="max-w-6xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic" data-testid="tab-basic">
                  <SettingsIcon className="h-4 w-4 mr-2" />
                  Basic Parameters
                </TabsTrigger>
                <TabsTrigger value="subjects" data-testid="tab-subjects">
                  <BookOpenIcon className="h-4 w-4 mr-2" />
                  Subjects
                </TabsTrigger>
                <TabsTrigger value="classrooms" data-testid="tab-classrooms">
                  <BuildingIcon className="h-4 w-4 mr-2" />
                  Classrooms
                </TabsTrigger>
                <TabsTrigger value="faculty" data-testid="tab-faculty">
                  <UsersIcon className="h-4 w-4 mr-2" />
                  Faculty
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-6">
                <ParameterForm 
                  departments={departments}
                  academicYears={academicYears}
                />
              </TabsContent>

              <TabsContent value="subjects" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Subject Configuration</CardTitle>
                    <Dialog open={showSubjectDialog} onOpenChange={setShowSubjectDialog}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-subject">
                          <PlusIcon className="h-4 w-4 mr-2" />
                          Add Subject
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>
                            {editingSubject ? "Edit Subject" : "Add New Subject"}
                          </DialogTitle>
                        </DialogHeader>
                        <SubjectForm
                          subject={editingSubject}
                          departments={departments}
                          onSuccess={() => {
                            setShowSubjectDialog(false);
                            setEditingSubject(null);
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    {subjectsLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
                        ))}
                      </div>
                    ) : subjects && subjects.length > 0 ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject Name</TableHead>
                              <TableHead>Code</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Semester</TableHead>
                              <TableHead>Hours/Week</TableHead>
                              <TableHead>Room Type</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {subjects.map((subject: any) => (
                              <TableRow key={subject.id}>
                                <TableCell className="font-medium">{subject.name}</TableCell>
                                <TableCell>{subject.code}</TableCell>
                                <TableCell>
                                  {departments?.find((d: any) => d.id === subject.departmentId)?.name || 'Unknown'}
                                </TableCell>
                                <TableCell>{subject.semesterNumber}</TableCell>
                                <TableCell>{subject.hoursPerWeek}</TableCell>
                                <TableCell className="capitalize">{subject.roomType.replace('_', ' ')}</TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setEditingSubject(subject);
                                        setShowSubjectDialog(true);
                                      }}
                                      data-testid={`button-edit-subject-${subject.id}`}
                                    >
                                      <EditIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => deleteSubjectMutation.mutate(subject.id)}
                                      disabled={deleteSubjectMutation.isPending}
                                      data-testid={`button-delete-subject-${subject.id}`}
                                    >
                                      <TrashIcon className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BookOpenIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No subjects configured yet.</p>
                        <p className="text-sm text-muted-foreground mt-2">Add your first subject to get started.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="classrooms" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Classroom Management</CardTitle>
                    <Button data-testid="button-add-classroom">
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Classroom
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {classroomsLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
                        ))}
                      </div>
                    ) : classrooms && classrooms.length > 0 ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Capacity</TableHead>
                              <TableHead>Building</TableHead>
                              <TableHead>Floor</TableHead>
                              <TableHead>Features</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {classrooms.map((classroom: any) => (
                              <TableRow key={classroom.id}>
                                <TableCell className="font-medium">{classroom.name}</TableCell>
                                <TableCell className="capitalize">{classroom.type.replace('_', ' ')}</TableCell>
                                <TableCell>{classroom.capacity}</TableCell>
                                <TableCell>{classroom.building || 'N/A'}</TableCell>
                                <TableCell>{classroom.floor || 'N/A'}</TableCell>
                                <TableCell>
                                  <div className="flex flex-wrap gap-1">
                                    {classroom.hasProjector && (
                                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Projector</span>
                                    )}
                                    {classroom.hasAirConditioning && (
                                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">AC</span>
                                    )}
                                    {classroom.hasWhiteboard && (
                                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">Whiteboard</span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      data-testid={`button-edit-classroom-${classroom.id}`}
                                    >
                                      <EditIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => deleteClassroomMutation.mutate(classroom.id)}
                                      disabled={deleteClassroomMutation.isPending}
                                      data-testid={`button-delete-classroom-${classroom.id}`}
                                    >
                                      <TrashIcon className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BuildingIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No classrooms configured yet.</p>
                        <p className="text-sm text-muted-foreground mt-2">Add your first classroom to get started.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="faculty" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Faculty Management</CardTitle>
                    <Button data-testid="button-add-faculty">
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Faculty
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {facultyLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
                        ))}
                      </div>
                    ) : faculty && faculty.length > 0 ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Employee ID</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Specialization</TableHead>
                              <TableHead>Max Hours/Week</TableHead>
                              <TableHead>Avg Leave Days/Month</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {faculty.map((member: any) => (
                              <TableRow key={member.id}>
                                <TableCell className="font-medium">{member.employeeId}</TableCell>
                                <TableCell>
                                  {departments?.find((d: any) => d.id === member.departmentId)?.name || 'Unknown'}
                                </TableCell>
                                <TableCell>{member.specialization || 'N/A'}</TableCell>
                                <TableCell>{member.maxHoursPerWeek}</TableCell>
                                <TableCell>{member.averageLeaveDaysPerMonth}</TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      data-testid={`button-edit-faculty-${member.id}`}
                                    >
                                      <EditIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => deleteFacultyMutation.mutate(member.id)}
                                      disabled={deleteFacultyMutation.isPending}
                                      data-testid={`button-delete-faculty-${member.id}`}
                                    >
                                      <TrashIcon className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <UsersIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No faculty members registered yet.</p>
                        <p className="text-sm text-muted-foreground mt-2">Add your first faculty member to get started.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
