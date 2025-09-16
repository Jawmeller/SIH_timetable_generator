import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { insertSubjectSchema } from "@shared/schema";
import { z } from "zod";

const subjectFormSchema = insertSubjectSchema.extend({
  credits: z.number().min(1, "Credits must be at least 1").max(10, "Credits cannot exceed 10"),
  hoursPerWeek: z.number().min(1, "Hours per week must be at least 1").max(20, "Hours per week cannot exceed 20"),
  semesterNumber: z.number().min(1, "Semester must be at least 1").max(8, "Semester cannot exceed 8"),
});

type SubjectFormData = z.infer<typeof subjectFormSchema>;

interface SubjectFormProps {
  subject?: any;
  departments?: any[];
  onSuccess?: () => void;
}

export function SubjectForm({ subject, departments = [], onSuccess }: SubjectFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SubjectFormData>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: {
      name: subject?.name || "",
      code: subject?.code || "",
      credits: subject?.credits || 3,
      hoursPerWeek: subject?.hoursPerWeek || 4,
      departmentId: subject?.departmentId || "",
      semesterNumber: subject?.semesterNumber || 1,
      roomType: subject?.roomType || "lecture_hall",
      requiresLab: subject?.requiresLab || false,
      isElective: subject?.isElective || false,
    },
  });

  // Reset form when subject changes
  useEffect(() => {
    if (subject) {
      form.reset({
        name: subject.name,
        code: subject.code,
        credits: subject.credits,
        hoursPerWeek: subject.hoursPerWeek,
        departmentId: subject.departmentId,
        semesterNumber: subject.semesterNumber,
        roomType: subject.roomType,
        requiresLab: subject.requiresLab,
        isElective: subject.isElective,
      });
    }
  }, [subject, form]);

  const createSubjectMutation = useMutation({
    mutationFn: async (data: SubjectFormData) => {
      const response = await apiRequest("POST", "/api/subjects", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({
        title: "Success",
        description: "Subject created successfully",
      });
      form.reset();
      onSuccess?.();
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
        description: "Failed to create subject",
        variant: "destructive",
      });
    },
  });

  const updateSubjectMutation = useMutation({
    mutationFn: async (data: SubjectFormData) => {
      const response = await apiRequest("PUT", `/api/subjects/${subject.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({
        title: "Success",
        description: "Subject updated successfully",
      });
      onSuccess?.();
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
        description: "Failed to update subject",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SubjectFormData) => {
    if (subject) {
      updateSubjectMutation.mutate(data);
    } else {
      createSubjectMutation.mutate(data);
    }
  };

  const isLoading = createSubjectMutation.isPending || updateSubjectMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="subject-form">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject Name *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Data Structures and Algorithms"
                    {...field}
                    data-testid="input-subject-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject Code *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., CS301"
                    {...field}
                    data-testid="input-subject-code"
                  />
                </FormControl>
                <FormDescription>
                  Unique identifier for the subject
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="credits"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Credits *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    data-testid="input-subject-credits"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="hoursPerWeek"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hours per Week *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="20"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    data-testid="input-subject-hours"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="semesterNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Semester *</FormLabel>
                <FormControl>
                  <Select 
                    value={field.value?.toString()} 
                    onValueChange={(value) => field.onChange(parseInt(value))}
                  >
                    <SelectTrigger data-testid="select-subject-semester">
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="departmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department *</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-testid="select-subject-department">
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roomType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Type *</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-testid="select-subject-room-type">
                      <SelectValue placeholder="Select room type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lecture_hall">Lecture Hall</SelectItem>
                      <SelectItem value="lab">Laboratory</SelectItem>
                      <SelectItem value="seminar_room">Seminar Room</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormDescription>
                  Type of room required for this subject
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="requiresLab"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Requires Laboratory</FormLabel>
                  <FormDescription>
                    This subject requires laboratory sessions
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value || false}
                    onCheckedChange={field.onChange}
                    data-testid="switch-subject-requires-lab"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isElective"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Elective Subject</FormLabel>
                  <FormDescription>
                    This is an elective subject (optional for students)
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value || false}
                    onCheckedChange={field.onChange}
                    data-testid="switch-subject-is-elective"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-4 pt-6">
          <Button 
            type="button" 
            variant="outline"
            onClick={() => {
              form.reset();
              onSuccess?.();
            }}
            disabled={isLoading}
            data-testid="button-cancel-subject"
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={isLoading}
            data-testid="button-save-subject"
          >
            {isLoading 
              ? (subject ? "Updating..." : "Creating...") 
              : (subject ? "Update Subject" : "Create Subject")
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}
