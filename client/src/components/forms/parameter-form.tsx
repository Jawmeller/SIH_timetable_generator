import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

const parametersSchema = z.object({
  departmentId: z.string().min(1, "Department is required"),
  academicYearId: z.string().min(1, "Academic year is required"),
  maxClassesPerDay: z.number().min(1).max(12),
  minBreakBetweenClasses: z.number().min(5).max(60),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  classDuration: z.number().min(30).max(180),
  lunchBreakDuration: z.number().min(30).max(120),
  lunchBreakStart: z.string().min(1, "Lunch break start time is required"),
  workingDays: z.string().min(1, "Working days are required"),
});

type ParametersFormData = z.infer<typeof parametersSchema>;

interface ParameterFormProps {
  departments?: any[];
  academicYears?: any[];
}

export function ParameterForm({ departments = [], academicYears = [] }: ParameterFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");

  const form = useForm<ParametersFormData>({
    resolver: zodResolver(parametersSchema),
    defaultValues: {
      maxClassesPerDay: 8,
      minBreakBetweenClasses: 10,
      startTime: "09:00",
      endTime: "17:00",
      classDuration: 60,
      lunchBreakDuration: 60,
      lunchBreakStart: "12:00",
      workingDays: "monday,tuesday,wednesday,thursday,friday",
    },
  });

  // Fetch existing parameters when department and academic year are selected
  const { data: existingParameters } = useQuery({
    queryKey: ["/api/scheduling-parameters", { departmentId: selectedDepartment, academicYearId: selectedAcademicYear }],
    queryFn: async () => {
      if (!selectedDepartment || !selectedAcademicYear) return null;
      const response = await fetch(
        `/api/scheduling-parameters?departmentId=${selectedDepartment}&academicYearId=${selectedAcademicYear}`,
        { credentials: "include" }
      );
      if (!response.ok) return null;
      return response.json();
    },
    enabled: !!(selectedDepartment && selectedAcademicYear),
    retry: false,
  });

  // Update form when existing parameters are loaded
  useEffect(() => {
    if (existingParameters) {
      form.reset({
        departmentId: existingParameters.departmentId,
        academicYearId: existingParameters.academicYearId,
        maxClassesPerDay: existingParameters.maxClassesPerDay,
        minBreakBetweenClasses: existingParameters.minBreakBetweenClasses,
        startTime: existingParameters.startTime,
        endTime: existingParameters.endTime,
        classDuration: existingParameters.classDuration,
        lunchBreakDuration: existingParameters.lunchBreakDuration,
        lunchBreakStart: existingParameters.lunchBreakStart,
        workingDays: existingParameters.workingDays,
      });
    }
  }, [existingParameters, form]);

  const saveParametersMutation = useMutation({
    mutationFn: async (data: ParametersFormData) => {
      await apiRequest("POST", "/api/scheduling-parameters", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling-parameters"] });
      toast({
        title: "Success",
        description: "Scheduling parameters saved successfully",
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
        description: "Failed to save scheduling parameters",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ParametersFormData) => {
    if (!selectedDepartment || !selectedAcademicYear) {
      toast({
        title: "Missing Selection",
        description: "Please select both department and academic year",
        variant: "destructive",
      });
      return;
    }

    saveParametersMutation.mutate({
      ...data,
      departmentId: selectedDepartment,
      academicYearId: selectedAcademicYear,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Selection Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Select Context</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="department-select">Department</Label>
            <Select 
              value={selectedDepartment} 
              onValueChange={(value) => {
                setSelectedDepartment(value);
                form.setValue("departmentId", value);
              }}
            >
              <SelectTrigger id="department-select" data-testid="select-parameter-department">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept: any) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="academic-year-select">Academic Year</Label>
            <Select 
              value={selectedAcademicYear} 
              onValueChange={(value) => {
                setSelectedAcademicYear(value);
                form.setValue("academicYearId", value);
              }}
            >
              <SelectTrigger id="academic-year-select" data-testid="select-parameter-academic-year">
                <SelectValue placeholder="Select academic year" />
              </SelectTrigger>
              <SelectContent>
                {academicYears.map((year: any) => (
                  <SelectItem key={year.id} value={year.id}>
                    {year.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Basic Parameters Form */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="maxClassesPerDay"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Classes per Day</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-max-classes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="classDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-class-duration"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          {...field}
                          data-testid="input-start-time"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          {...field}
                          data-testid="input-end-time"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lunchBreakStart"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lunch Break Start</FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          {...field}
                          data-testid="input-lunch-start"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lunchBreakDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lunch Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-lunch-duration"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="minBreakBetweenClasses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min Break Between Classes (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-min-break"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-4 pt-4">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => form.reset()}
                  data-testid="button-reset-parameters"
                >
                  Reset to Defaults
                </Button>
                <Button 
                  type="submit"
                  disabled={saveParametersMutation.isPending}
                  data-testid="button-save-parameters"
                >
                  {saveParametersMutation.isPending ? "Saving..." : "Save Parameters"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
