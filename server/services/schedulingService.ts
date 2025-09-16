import { storage } from "../storage";
import type { 
  Subject, 
  Faculty, 
  Classroom, 
  Batch, 
  Schedule, 
  TimeSlot, 
  SchedulingParameters,
  InsertSchedule,
  InsertTimeSlot,
  InsertConflict
} from "@shared/schema";

interface GenerateScheduleOptions {
  departmentId: string;
  semesterNumber: number;
  academicYearId: string;
  batchId: string;
  generatedBy: string;
  numberOfOptions?: number;
  optimizationPreferences?: {
    maximizeRoomUtilization?: boolean;
    balanceFacultyWorkload?: boolean;
    minimizeStudentTravelTime?: boolean;
  };
}

interface ScheduleOption {
  schedule: Schedule;
  timeSlots: TimeSlot[];
  conflicts: any[];
  optimizationScore: number;
  roomUtilization: number;
  facultyLoadBalance: number;
  conflictCount: number;
}

interface TimeSlotAssignment {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  facultyId: string;
  classroomId: string;
  batchId: string;
}

class SchedulingService {
  private readonly DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  
  async generateScheduleOptions(options: GenerateScheduleOptions): Promise<ScheduleOption[]> {
    const {
      departmentId,
      semesterNumber,
      academicYearId,
      batchId,
      generatedBy,
      numberOfOptions = 3,
      optimizationPreferences = {}
    } = options;

    // Fetch required data
    const subjects = await storage.getSubjectsBySemester(departmentId, semesterNumber);
    const faculty = await storage.getFacultyByDepartment(departmentId);
    const classrooms = await storage.getAllClassrooms();
    const batch = await storage.getBatch(batchId);
    const parameters = await storage.getSchedulingParameters(departmentId, academicYearId);
    const fixedTimeSlots = await storage.getFixedTimeSlotsByDepartment(departmentId);

    if (!batch || !parameters) {
      throw new Error("Required data not found for schedule generation");
    }

    // Generate subject-faculty mappings
    const subjectFacultyMap = new Map<string, string[]>();
    for (const subject of subjects) {
      const assignments = await storage.getSubjectFacultyAssignments(subject.id);
      subjectFacultyMap.set(subject.id, assignments.map(a => a.facultyId));
    }

    const scheduleOptions: ScheduleOption[] = [];

    // Generate multiple schedule options using different strategies
    for (let i = 0; i < numberOfOptions; i++) {
      const strategy = this.getOptimizationStrategy(i, optimizationPreferences);
      const option = await this.generateSingleSchedule({
        subjects,
        faculty,
        classrooms,
        batch,
        parameters,
        fixedTimeSlots,
        subjectFacultyMap,
        departmentId,
        semesterNumber,
        academicYearId,
        batchId,
        generatedBy,
        strategy
      });
      
      scheduleOptions.push(option);
    }

    // Sort by optimization score
    scheduleOptions.sort((a, b) => b.optimizationScore - a.optimizationScore);

    return scheduleOptions;
  }

  private getOptimizationStrategy(index: number, preferences: any) {
    const strategies = [
      { priority: 'room_utilization', weight: 0.4 },
      { priority: 'faculty_balance', weight: 0.4 },
      { priority: 'conflict_minimization', weight: 0.5 }
    ];
    
    return strategies[index % strategies.length];
  }

  private async generateSingleSchedule(data: {
    subjects: Subject[];
    faculty: Faculty[];
    classrooms: Classroom[];
    batch: Batch;
    parameters: SchedulingParameters;
    fixedTimeSlots: any[];
    subjectFacultyMap: Map<string, string[]>;
    departmentId: string;
    semesterNumber: number;
    academicYearId: string;
    batchId: string;
    generatedBy: string;
    strategy: any;
  }): Promise<ScheduleOption> {
    const {
      subjects,
      faculty,
      classrooms,
      batch,
      parameters,
      subjectFacultyMap,
      departmentId,
      semesterNumber,
      academicYearId,
      batchId,
      generatedBy,
      strategy
    } = data;

    // Create schedule record
    const scheduleData: InsertSchedule = {
      name: `${batch.name} - Semester ${semesterNumber} - Auto Generated`,
      departmentId,
      semesterNumber,
      academicYearId,
      batchId,
      generatedBy,
      status: 'draft'
    };

    const schedule = await storage.createSchedule(scheduleData);

    // Generate time slots using greedy algorithm
    const timeSlots: TimeSlotAssignment[] = [];
    const conflicts: any[] = [];

    // Create time grid
    const timeGrid = this.createTimeGrid(parameters);
    
    // Track faculty and classroom availability
    const facultySchedule = new Map<string, Set<string>>();
    const classroomSchedule = new Map<string, Set<string>>();
    
    // Initialize availability tracking
    faculty.forEach(f => facultySchedule.set(f.id, new Set()));
    classrooms.forEach(c => classroomSchedule.set(c.id, new Set()));

    // Apply fixed time slots first
    // (Implementation would go here for fixed slots)

    // Assign subjects using greedy approach
    for (const subject of subjects) {
      const hoursAssigned = await this.assignSubjectToSchedule({
        subject,
        subjectFacultyMap,
        faculty,
        classrooms,
        timeGrid,
        facultySchedule,
        classroomSchedule,
        parameters,
        batchId,
        strategy
      });

      timeSlots.push(...hoursAssigned);
    }

    // Save time slots to database
    const savedTimeSlots: TimeSlot[] = [];
    for (const slot of timeSlots) {
      const timeSlotData: InsertTimeSlot = {
        scheduleId: schedule.id,
        ...slot
      };
      const savedSlot = await storage.createTimeSlot(timeSlotData);
      savedTimeSlots.push(savedSlot);
    }

    // Detect and save conflicts
    const detectedConflicts = this.detectConflicts(savedTimeSlots);
    for (const conflict of detectedConflicts) {
      const conflictData: InsertConflict = {
        scheduleId: schedule.id,
        type: conflict.type,
        description: conflict.description,
        severity: conflict.severity,
        timeSlot1Id: conflict.timeSlot1Id,
        timeSlot2Id: conflict.timeSlot2Id
      };
      await storage.createConflict(conflictData);
      conflicts.push(conflict);
    }

    // Calculate metrics
    const metrics = this.calculateOptimizationMetrics(savedTimeSlots, classrooms, faculty);
    
    // Update schedule with calculated metrics
    const updatedSchedule = await storage.updateSchedule(schedule.id, {
      optimizationScore: metrics.optimizationScore.toString(),
      roomUtilization: metrics.roomUtilization,
      facultyLoadBalance: metrics.facultyLoadBalance,
      conflictCount: conflicts.length
    });

    return {
      schedule: updatedSchedule,
      timeSlots: savedTimeSlots,
      conflicts,
      optimizationScore: metrics.optimizationScore,
      roomUtilization: metrics.roomUtilization,
      facultyLoadBalance: metrics.facultyLoadBalance,
      conflictCount: conflicts.length
    };
  }

  private createTimeGrid(parameters: SchedulingParameters) {
    const grid = new Map<string, string[]>();
    const startHour = parseInt((parameters.startTime || '09:00').split(':')[0]);
    const endHour = parseInt((parameters.endTime || '17:00').split(':')[0]);
    const classDuration = (parameters.classDuration || 60) / 60; // Convert to hours
    
    const workingDays = (parameters.workingDays || 'monday,tuesday,wednesday,thursday,friday').split(',');
    
    for (const day of workingDays) {
      const daySlots: string[] = [];
      for (let hour = startHour; hour < endHour; hour += classDuration) {
        const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
        daySlots.push(timeSlot);
      }
      grid.set(day, daySlots);
    }
    
    return grid;
  }

  private async assignSubjectToSchedule(data: {
    subject: Subject;
    subjectFacultyMap: Map<string, string[]>;
    faculty: Faculty[];
    classrooms: Classroom[];
    timeGrid: Map<string, string[]>;
    facultySchedule: Map<string, Set<string>>;
    classroomSchedule: Map<string, Set<string>>;
    parameters: SchedulingParameters;
    batchId: string;
    strategy: any;
  }): Promise<TimeSlotAssignment[]> {
    const {
      subject,
      subjectFacultyMap,
      faculty,
      classrooms,
      timeGrid,
      facultySchedule,
      classroomSchedule,
      parameters,
      batchId,
      strategy
    } = data;

    const assignments: TimeSlotAssignment[] = [];
    const assignedFacultyIds = subjectFacultyMap.get(subject.id) || [];
    
    if (assignedFacultyIds.length === 0) {
      return assignments; // No faculty assigned to this subject
    }

    // Find suitable classrooms for this subject
    const suitableClassrooms = classrooms.filter(classroom => 
      classroom.type === subject.roomType || 
      (subject.roomType === 'lab' && classroom.type === 'lab') ||
      (subject.roomType === 'lecture_hall' && ['lecture_hall', 'seminar_room'].includes(classroom.type))
    );

    let hoursToAssign = subject.hoursPerWeek;
    
    // Use greedy approach to assign time slots
    for (const day of this.DAYS_OF_WEEK) {
      if (hoursToAssign <= 0) break;
      
      const daySlots = timeGrid.get(day) || [];
      
      for (const timeSlot of daySlots) {
        if (hoursToAssign <= 0) break;
        
        const slotKey = `${day}_${timeSlot}`;
        
        // Try to find available faculty
        const availableFaculty = assignedFacultyIds.find(facultyId => 
          !facultySchedule.get(facultyId)?.has(slotKey)
        );
        
        if (!availableFaculty) continue;
        
        // Try to find available classroom
        const availableClassroom = suitableClassrooms.find(classroom =>
          !classroomSchedule.get(classroom.id)?.has(slotKey)
        );
        
        if (!availableClassroom) continue;
        
        // Calculate end time
        const startHour = parseInt(timeSlot.split(':')[0]);
        const endTime = `${(startHour + 1).toString().padStart(2, '0')}:00`;
        
        // Create assignment
        const assignment: TimeSlotAssignment = {
          dayOfWeek: day,
          startTime: timeSlot,
          endTime,
          subjectId: subject.id,
          facultyId: availableFaculty,
          classroomId: availableClassroom.id,
          batchId
        };
        
        assignments.push(assignment);
        
        // Mark as occupied
        facultySchedule.get(availableFaculty)?.add(slotKey);
        classroomSchedule.get(availableClassroom.id)?.add(slotKey);
        
        hoursToAssign--;
      }
    }
    
    return assignments;
  }

  private detectConflicts(timeSlots: TimeSlot[]): any[] {
    const conflicts: any[] = [];
    
    for (let i = 0; i < timeSlots.length; i++) {
      for (let j = i + 1; j < timeSlots.length; j++) {
        const slot1 = timeSlots[i];
        const slot2 = timeSlots[j];
        
        // Check if slots overlap in time
        if (slot1.dayOfWeek === slot2.dayOfWeek && 
            slot1.startTime === slot2.startTime) {
          
          // Faculty conflict
          if (slot1.facultyId === slot2.facultyId) {
            conflicts.push({
              type: 'faculty_overlap',
              description: `Faculty double-booked on ${slot1.dayOfWeek} at ${slot1.startTime}`,
              severity: 'critical',
              timeSlot1Id: slot1.id,
              timeSlot2Id: slot2.id
            });
          }
          
          // Classroom conflict
          if (slot1.classroomId === slot2.classroomId) {
            conflicts.push({
              type: 'room_overlap',
              description: `Classroom double-booked on ${slot1.dayOfWeek} at ${slot1.startTime}`,
              severity: 'critical',
              timeSlot1Id: slot1.id,
              timeSlot2Id: slot2.id
            });
          }
          
          // Batch conflict
          if (slot1.batchId === slot2.batchId) {
            conflicts.push({
              type: 'batch_overlap',
              description: `Batch double-booked on ${slot1.dayOfWeek} at ${slot1.startTime}`,
              severity: 'critical',
              timeSlot1Id: slot1.id,
              timeSlot2Id: slot2.id
            });
          }
        }
      }
    }
    
    return conflicts;
  }

  private calculateOptimizationMetrics(timeSlots: TimeSlot[], classrooms: Classroom[], faculty: Faculty[]) {
    // Room utilization: percentage of time slots that have classroom assignments
    const slotsWithRooms = timeSlots.filter(slot => slot.classroomId).length;
    const roomUtilization = timeSlots.length > 0 ? Math.round((slotsWithRooms / timeSlots.length) * 100) : 0;
    
    // Faculty load balance: simplified calculation
    const facultyHours = new Map<string, number>();
    timeSlots.forEach(slot => {
      if (slot.facultyId) {
        facultyHours.set(slot.facultyId, (facultyHours.get(slot.facultyId) || 0) + 1);
      }
    });
    
    const hoursArray = Array.from(facultyHours.values());
    const avgHours = hoursArray.length > 0 ? hoursArray.reduce((a, b) => a + b, 0) / hoursArray.length : 0;
    const variance = hoursArray.length > 0 
      ? hoursArray.reduce((sum, hours) => sum + Math.pow(hours - avgHours, 2), 0) / hoursArray.length 
      : 0;
    
    const facultyLoadBalance = Math.max(0, Math.round(100 - (variance * 10))); // Simplified scoring
    
    // Overall optimization score (weighted average)
    const optimizationScore = Math.round(
      (roomUtilization * 0.4) + 
      (facultyLoadBalance * 0.4) + 
      (20 * 0.2) // Base score for having a valid schedule
    ) / 10;
    
    return {
      roomUtilization,
      facultyLoadBalance,
      optimizationScore: Math.min(10, Math.max(1, optimizationScore))
    };
  }
}

export const schedulingService = new SchedulingService();
