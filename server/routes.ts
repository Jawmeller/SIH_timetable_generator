import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertDepartmentSchema,
  insertClassroomSchema,
  insertFacultySchema,
  insertSubjectSchema,
  insertBatchSchema,
  insertSchedulingParametersSchema,
  insertScheduleSchema,
  insertSubjectFacultySchema,
} from "@shared/schema";
import { schedulingService } from "./services/schedulingService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const departmentId = user?.department || undefined;
      const stats = await storage.getDashboardStats(departmentId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Department routes
  app.get('/api/departments', isAuthenticated, async (req, res) => {
    try {
      const departments = await storage.getAllDepartments();
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post('/api/departments', isAuthenticated, async (req, res) => {
    try {
      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.status(201).json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      res.status(500).json({ message: "Failed to create department" });
    }
  });

  app.put('/api/departments/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const departmentData = insertDepartmentSchema.partial().parse(req.body);
      const department = await storage.updateDepartment(id, departmentData);
      res.json(department);
    } catch (error) {
      console.error("Error updating department:", error);
      res.status(500).json({ message: "Failed to update department" });
    }
  });

  app.delete('/api/departments/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteDepartment(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting department:", error);
      res.status(500).json({ message: "Failed to delete department" });
    }
  });

  // Academic Year routes
  app.get('/api/academic-years', isAuthenticated, async (req, res) => {
    try {
      const academicYears = await storage.getAllAcademicYears();
      res.json(academicYears);
    } catch (error) {
      console.error("Error fetching academic years:", error);
      res.status(500).json({ message: "Failed to fetch academic years" });
    }
  });

  app.get('/api/academic-years/active', isAuthenticated, async (req, res) => {
    try {
      const activeYear = await storage.getActiveAcademicYear();
      res.json(activeYear);
    } catch (error) {
      console.error("Error fetching active academic year:", error);
      res.status(500).json({ message: "Failed to fetch active academic year" });
    }
  });

  // Classroom routes
  app.get('/api/classrooms', isAuthenticated, async (req, res) => {
    try {
      const classrooms = await storage.getAllClassrooms();
      res.json(classrooms);
    } catch (error) {
      console.error("Error fetching classrooms:", error);
      res.status(500).json({ message: "Failed to fetch classrooms" });
    }
  });

  app.post('/api/classrooms', isAuthenticated, async (req, res) => {
    try {
      const classroomData = insertClassroomSchema.parse(req.body);
      const classroom = await storage.createClassroom(classroomData);
      res.status(201).json(classroom);
    } catch (error) {
      console.error("Error creating classroom:", error);
      res.status(500).json({ message: "Failed to create classroom" });
    }
  });

  app.put('/api/classrooms/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const classroomData = insertClassroomSchema.partial().parse(req.body);
      const classroom = await storage.updateClassroom(id, classroomData);
      res.json(classroom);
    } catch (error) {
      console.error("Error updating classroom:", error);
      res.status(500).json({ message: "Failed to update classroom" });
    }
  });

  app.delete('/api/classrooms/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteClassroom(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting classroom:", error);
      res.status(500).json({ message: "Failed to delete classroom" });
    }
  });

  // Faculty routes
  app.get('/api/faculty', isAuthenticated, async (req, res) => {
    try {
      const { departmentId } = req.query;
      const facultyList = departmentId 
        ? await storage.getFacultyByDepartment(departmentId as string)
        : await storage.getAllFaculty();
      res.json(facultyList);
    } catch (error) {
      console.error("Error fetching faculty:", error);
      res.status(500).json({ message: "Failed to fetch faculty" });
    }
  });

  app.post('/api/faculty', isAuthenticated, async (req, res) => {
    try {
      const facultyData = insertFacultySchema.parse(req.body);
      const faculty = await storage.createFaculty(facultyData);
      res.status(201).json(faculty);
    } catch (error) {
      console.error("Error creating faculty:", error);
      res.status(500).json({ message: "Failed to create faculty" });
    }
  });

  app.put('/api/faculty/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const facultyData = insertFacultySchema.partial().parse(req.body);
      const faculty = await storage.updateFaculty(id, facultyData);
      res.json(faculty);
    } catch (error) {
      console.error("Error updating faculty:", error);
      res.status(500).json({ message: "Failed to update faculty" });
    }
  });

  app.delete('/api/faculty/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFaculty(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting faculty:", error);
      res.status(500).json({ message: "Failed to delete faculty" });
    }
  });

  // Subject routes
  app.get('/api/subjects', isAuthenticated, async (req, res) => {
    try {
      const { departmentId, semesterNumber } = req.query;
      let subjects;
      
      if (departmentId && semesterNumber) {
        subjects = await storage.getSubjectsBySemester(
          departmentId as string, 
          parseInt(semesterNumber as string)
        );
      } else if (departmentId) {
        subjects = await storage.getSubjectsByDepartment(departmentId as string);
      } else {
        subjects = await storage.getAllSubjects();
      }
      
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post('/api/subjects', isAuthenticated, async (req, res) => {
    try {
      const subjectData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(subjectData);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  app.put('/api/subjects/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const subjectData = insertSubjectSchema.partial().parse(req.body);
      const subject = await storage.updateSubject(id, subjectData);
      res.json(subject);
    } catch (error) {
      console.error("Error updating subject:", error);
      res.status(500).json({ message: "Failed to update subject" });
    }
  });

  app.delete('/api/subjects/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSubject(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting subject:", error);
      res.status(500).json({ message: "Failed to delete subject" });
    }
  });

  // Subject Faculty Assignment routes
  app.post('/api/subjects/:subjectId/faculty', isAuthenticated, async (req, res) => {
    try {
      const { subjectId } = req.params;
      const assignmentData = insertSubjectFacultySchema.parse({
        ...req.body,
        subjectId
      });
      const assignment = await storage.assignFacultyToSubject(assignmentData);
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error assigning faculty to subject:", error);
      res.status(500).json({ message: "Failed to assign faculty to subject" });
    }
  });

  app.get('/api/subjects/:subjectId/faculty', isAuthenticated, async (req, res) => {
    try {
      const { subjectId } = req.params;
      const assignments = await storage.getSubjectFacultyAssignments(subjectId);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching subject faculty assignments:", error);
      res.status(500).json({ message: "Failed to fetch subject faculty assignments" });
    }
  });

  app.delete('/api/subject-faculty/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.removeFacultyFromSubject(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing faculty from subject:", error);
      res.status(500).json({ message: "Failed to remove faculty from subject" });
    }
  });

  // Batch routes
  app.get('/api/batches', isAuthenticated, async (req, res) => {
    try {
      const { departmentId } = req.query;
      const batches = departmentId 
        ? await storage.getBatchesByDepartment(departmentId as string)
        : await storage.getAllBatches();
      res.json(batches);
    } catch (error) {
      console.error("Error fetching batches:", error);
      res.status(500).json({ message: "Failed to fetch batches" });
    }
  });

  app.post('/api/batches', isAuthenticated, async (req, res) => {
    try {
      const batchData = insertBatchSchema.parse(req.body);
      const batch = await storage.createBatch(batchData);
      res.status(201).json(batch);
    } catch (error) {
      console.error("Error creating batch:", error);
      res.status(500).json({ message: "Failed to create batch" });
    }
  });

  app.put('/api/batches/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const batchData = insertBatchSchema.partial().parse(req.body);
      const batch = await storage.updateBatch(id, batchData);
      res.json(batch);
    } catch (error) {
      console.error("Error updating batch:", error);
      res.status(500).json({ message: "Failed to update batch" });
    }
  });

  app.delete('/api/batches/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBatch(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting batch:", error);
      res.status(500).json({ message: "Failed to delete batch" });
    }
  });

  // Scheduling Parameters routes
  app.get('/api/scheduling-parameters', isAuthenticated, async (req, res) => {
    try {
      const { departmentId, academicYearId } = req.query;
      
      if (!departmentId || !academicYearId) {
        return res.status(400).json({ message: "Department ID and Academic Year ID are required" });
      }
      
      const parameters = await storage.getSchedulingParameters(
        departmentId as string,
        academicYearId as string
      );
      res.json(parameters);
    } catch (error) {
      console.error("Error fetching scheduling parameters:", error);
      res.status(500).json({ message: "Failed to fetch scheduling parameters" });
    }
  });

  app.post('/api/scheduling-parameters', isAuthenticated, async (req, res) => {
    try {
      const parametersData = insertSchedulingParametersSchema.parse(req.body);
      const parameters = await storage.upsertSchedulingParameters(parametersData);
      res.json(parameters);
    } catch (error) {
      console.error("Error saving scheduling parameters:", error);
      res.status(500).json({ message: "Failed to save scheduling parameters" });
    }
  });

  // Schedule routes
  app.get('/api/schedules', isAuthenticated, async (req, res) => {
    try {
      const { departmentId, status } = req.query;
      let schedules;
      
      if (departmentId) {
        schedules = await storage.getSchedulesByDepartment(departmentId as string);
      } else if (status) {
        schedules = await storage.getSchedulesByStatus(status as string);
      } else {
        schedules = await storage.getAllSchedules();
      }
      
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching schedules:", error);
      res.status(500).json({ message: "Failed to fetch schedules" });
    }
  });

  app.get('/api/schedules/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const schedule = await storage.getSchedule(id);
      
      if (!schedule) {
        return res.status(404).json({ message: "Schedule not found" });
      }
      
      const timeSlots = await storage.getTimeSlotsBySchedule(id);
      const conflicts = await storage.getConflictsBySchedule(id);
      
      res.json({
        ...schedule,
        timeSlots,
        conflicts
      });
    } catch (error) {
      console.error("Error fetching schedule:", error);
      res.status(500).json({ message: "Failed to fetch schedule" });
    }
  });

  app.post('/api/schedules/generate', isAuthenticated, async (req: any, res) => {
    try {
      const {
        departmentId,
        semesterNumber,
        academicYearId,
        batchId,
        numberOfOptions = 3,
        optimizationPreferences = {}
      } = req.body;

      if (!departmentId || !semesterNumber || !academicYearId || !batchId) {
        return res.status(400).json({ 
          message: "Department ID, Semester Number, Academic Year ID, and Batch ID are required" 
        });
      }

      const generatedBy = req.user.claims.sub;
      
      const scheduleOptions = await schedulingService.generateScheduleOptions({
        departmentId,
        semesterNumber,
        academicYearId,
        batchId,
        generatedBy,
        numberOfOptions,
        optimizationPreferences
      });

      res.json({ scheduleOptions });
    } catch (error) {
      console.error("Error generating schedules:", error);
      res.status(500).json({ message: "Failed to generate schedules" });
    }
  });

  app.put('/api/schedules/:id/submit', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { comments } = req.body;
      
      const schedule = await storage.updateSchedule(id, {
        status: 'pending_approval',
        submittedAt: new Date(),
        comments
      });
      
      res.json(schedule);
    } catch (error) {
      console.error("Error submitting schedule for approval:", error);
      res.status(500).json({ message: "Failed to submit schedule for approval" });
    }
  });

  app.put('/api/schedules/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { comments } = req.body;
      const approvedBy = req.user.claims.sub;
      
      const schedule = await storage.updateSchedule(id, {
        status: 'approved',
        approvedBy,
        approvedAt: new Date(),
        comments
      });
      
      res.json(schedule);
    } catch (error) {
      console.error("Error approving schedule:", error);
      res.status(500).json({ message: "Failed to approve schedule" });
    }
  });

  app.put('/api/schedules/:id/reject', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { rejectionReason } = req.body;
      
      const schedule = await storage.updateSchedule(id, {
        status: 'rejected',
        rejectionReason
      });
      
      res.json(schedule);
    } catch (error) {
      console.error("Error rejecting schedule:", error);
      res.status(500).json({ message: "Failed to reject schedule" });
    }
  });

  app.delete('/api/schedules/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSchedule(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting schedule:", error);
      res.status(500).json({ message: "Failed to delete schedule" });
    }
  });

  // Conflict routes
  app.get('/api/schedules/:id/conflicts', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const conflicts = await storage.getConflictsBySchedule(id);
      res.json(conflicts);
    } catch (error) {
      console.error("Error fetching conflicts:", error);
      res.status(500).json({ message: "Failed to fetch conflicts" });
    }
  });

  app.put('/api/conflicts/:id/resolve', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { resolution } = req.body;
      
      const conflict = await storage.resolveConflict(id, resolution);
      res.json(conflict);
    } catch (error) {
      console.error("Error resolving conflict:", error);
      res.status(500).json({ message: "Failed to resolve conflict" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
