import {
  users,
  departments,
  academicYears,
  semesters,
  classrooms,
  faculty,
  subjects,
  subjectFaculty,
  batches,
  schedulingParameters,
  schedules,
  timeSlots,
  conflicts,
  fixedTimeSlots,
  type User,
  type UpsertUser,
  type Department,
  type InsertDepartment,
  type AcademicYear,
  type InsertAcademicYear,
  type Semester,
  type InsertSemester,
  type Classroom,
  type InsertClassroom,
  type Faculty,
  type InsertFaculty,
  type Subject,
  type InsertSubject,
  type SubjectFaculty,
  type InsertSubjectFaculty,
  type Batch,
  type InsertBatch,
  type SchedulingParameters,
  type InsertSchedulingParameters,
  type Schedule,
  type InsertSchedule,
  type TimeSlot,
  type InsertTimeSlot,
  type Conflict,
  type InsertConflict,
  type FixedTimeSlot,
  type InsertFixedTimeSlot,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Department operations
  getAllDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department>;
  deleteDepartment(id: string): Promise<void>;

  // Academic Year operations
  getAllAcademicYears(): Promise<AcademicYear[]>;
  getActiveAcademicYear(): Promise<AcademicYear | undefined>;
  createAcademicYear(academicYear: InsertAcademicYear): Promise<AcademicYear>;
  updateAcademicYear(id: string, academicYear: Partial<InsertAcademicYear>): Promise<AcademicYear>;

  // Classroom operations
  getAllClassrooms(): Promise<Classroom[]>;
  getClassroom(id: string): Promise<Classroom | undefined>;
  createClassroom(classroom: InsertClassroom): Promise<Classroom>;
  updateClassroom(id: string, classroom: Partial<InsertClassroom>): Promise<Classroom>;
  deleteClassroom(id: string): Promise<void>;

  // Faculty operations
  getAllFaculty(): Promise<Faculty[]>;
  getFacultyByDepartment(departmentId: string): Promise<Faculty[]>;
  getFaculty(id: string): Promise<Faculty | undefined>;
  createFaculty(faculty: InsertFaculty): Promise<Faculty>;
  updateFaculty(id: string, faculty: Partial<InsertFaculty>): Promise<Faculty>;
  deleteFaculty(id: string): Promise<void>;

  // Subject operations
  getAllSubjects(): Promise<Subject[]>;
  getSubjectsByDepartment(departmentId: string): Promise<Subject[]>;
  getSubjectsBySemester(departmentId: string, semesterNumber: number): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, subject: Partial<InsertSubject>): Promise<Subject>;
  deleteSubject(id: string): Promise<void>;

  // Subject Faculty operations
  assignFacultyToSubject(assignment: InsertSubjectFaculty): Promise<SubjectFaculty>;
  getSubjectFacultyAssignments(subjectId: string): Promise<SubjectFaculty[]>;
  removeFacultyFromSubject(id: string): Promise<void>;

  // Batch operations
  getAllBatches(): Promise<Batch[]>;
  getBatchesByDepartment(departmentId: string): Promise<Batch[]>;
  getBatch(id: string): Promise<Batch | undefined>;
  createBatch(batch: InsertBatch): Promise<Batch>;
  updateBatch(id: string, batch: Partial<InsertBatch>): Promise<Batch>;
  deleteBatch(id: string): Promise<void>;

  // Scheduling Parameters operations
  getSchedulingParameters(departmentId: string, academicYearId: string): Promise<SchedulingParameters | undefined>;
  upsertSchedulingParameters(parameters: InsertSchedulingParameters): Promise<SchedulingParameters>;

  // Schedule operations
  getAllSchedules(): Promise<Schedule[]>;
  getSchedulesByDepartment(departmentId: string): Promise<Schedule[]>;
  getSchedulesByStatus(status: string): Promise<Schedule[]>;
  getSchedule(id: string): Promise<Schedule | undefined>;
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule>;
  deleteSchedule(id: string): Promise<void>;

  // Time Slot operations
  getTimeSlotsBySchedule(scheduleId: string): Promise<TimeSlot[]>;
  createTimeSlot(timeSlot: InsertTimeSlot): Promise<TimeSlot>;
  updateTimeSlot(id: string, timeSlot: Partial<InsertTimeSlot>): Promise<TimeSlot>;
  deleteTimeSlot(id: string): Promise<void>;
  deleteTimeSlotsBySchedule(scheduleId: string): Promise<void>;

  // Conflict operations
  getConflictsBySchedule(scheduleId: string): Promise<Conflict[]>;
  createConflict(conflict: InsertConflict): Promise<Conflict>;
  resolveConflict(id: string, resolution: string): Promise<Conflict>;

  // Fixed Time Slot operations
  getFixedTimeSlotsByDepartment(departmentId: string): Promise<FixedTimeSlot[]>;
  createFixedTimeSlot(fixedTimeSlot: InsertFixedTimeSlot): Promise<FixedTimeSlot>;
  deleteFixedTimeSlot(id: string): Promise<void>;

  // Analytics
  getDashboardStats(departmentId?: string): Promise<{
    activeSchedules: number;
    roomUtilization: number;
    facultyLoad: number;
    conflictsResolved: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Department operations
  async getAllDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(asc(departments.name));
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [department] = await db.select().from(departments).where(eq(departments.id, id));
    return department;
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const [newDepartment] = await db.insert(departments).values(department).returning();
    return newDepartment;
  }

  async updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department> {
    const [updatedDepartment] = await db
      .update(departments)
      .set(department)
      .where(eq(departments.id, id))
      .returning();
    return updatedDepartment;
  }

  async deleteDepartment(id: string): Promise<void> {
    await db.delete(departments).where(eq(departments.id, id));
  }

  // Academic Year operations
  async getAllAcademicYears(): Promise<AcademicYear[]> {
    return await db.select().from(academicYears).orderBy(desc(academicYears.year));
  }

  async getActiveAcademicYear(): Promise<AcademicYear | undefined> {
    const [activeYear] = await db.select().from(academicYears).where(eq(academicYears.isActive, true));
    return activeYear;
  }

  async createAcademicYear(academicYear: InsertAcademicYear): Promise<AcademicYear> {
    const [newAcademicYear] = await db.insert(academicYears).values(academicYear).returning();
    return newAcademicYear;
  }

  async updateAcademicYear(id: string, academicYear: Partial<InsertAcademicYear>): Promise<AcademicYear> {
    const [updatedAcademicYear] = await db
      .update(academicYears)
      .set(academicYear)
      .where(eq(academicYears.id, id))
      .returning();
    return updatedAcademicYear;
  }

  // Classroom operations
  async getAllClassrooms(): Promise<Classroom[]> {
    return await db.select().from(classrooms).where(eq(classrooms.isActive, true)).orderBy(asc(classrooms.name));
  }

  async getClassroom(id: string): Promise<Classroom | undefined> {
    const [classroom] = await db.select().from(classrooms).where(eq(classrooms.id, id));
    return classroom;
  }

  async createClassroom(classroom: InsertClassroom): Promise<Classroom> {
    const [newClassroom] = await db.insert(classrooms).values(classroom).returning();
    return newClassroom;
  }

  async updateClassroom(id: string, classroom: Partial<InsertClassroom>): Promise<Classroom> {
    const [updatedClassroom] = await db
      .update(classrooms)
      .set(classroom)
      .where(eq(classrooms.id, id))
      .returning();
    return updatedClassroom;
  }

  async deleteClassroom(id: string): Promise<void> {
    await db.update(classrooms).set({ isActive: false }).where(eq(classrooms.id, id));
  }

  // Faculty operations
  async getAllFaculty(): Promise<Faculty[]> {
    return await db.select().from(faculty).where(eq(faculty.isActive, true));
  }

  async getFacultyByDepartment(departmentId: string): Promise<Faculty[]> {
    return await db
      .select()
      .from(faculty)
      .where(and(eq(faculty.departmentId, departmentId), eq(faculty.isActive, true)));
  }

  async getFaculty(id: string): Promise<Faculty | undefined> {
    const [facultyMember] = await db.select().from(faculty).where(eq(faculty.id, id));
    return facultyMember;
  }

  async createFaculty(facultyData: InsertFaculty): Promise<Faculty> {
    const [newFaculty] = await db.insert(faculty).values(facultyData).returning();
    return newFaculty;
  }

  async updateFaculty(id: string, facultyData: Partial<InsertFaculty>): Promise<Faculty> {
    const [updatedFaculty] = await db
      .update(faculty)
      .set(facultyData)
      .where(eq(faculty.id, id))
      .returning();
    return updatedFaculty;
  }

  async deleteFaculty(id: string): Promise<void> {
    await db.update(faculty).set({ isActive: false }).where(eq(faculty.id, id));
  }

  // Subject operations
  async getAllSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects).orderBy(asc(subjects.name));
  }

  async getSubjectsByDepartment(departmentId: string): Promise<Subject[]> {
    return await db
      .select()
      .from(subjects)
      .where(eq(subjects.departmentId, departmentId))
      .orderBy(asc(subjects.semesterNumber), asc(subjects.name));
  }

  async getSubjectsBySemester(departmentId: string, semesterNumber: number): Promise<Subject[]> {
    return await db
      .select()
      .from(subjects)
      .where(and(eq(subjects.departmentId, departmentId), eq(subjects.semesterNumber, semesterNumber)))
      .orderBy(asc(subjects.name));
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject;
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async updateSubject(id: string, subject: Partial<InsertSubject>): Promise<Subject> {
    const [updatedSubject] = await db
      .update(subjects)
      .set(subject)
      .where(eq(subjects.id, id))
      .returning();
    return updatedSubject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  // Subject Faculty operations
  async assignFacultyToSubject(assignment: InsertSubjectFaculty): Promise<SubjectFaculty> {
    const [newAssignment] = await db.insert(subjectFaculty).values(assignment).returning();
    return newAssignment;
  }

  async getSubjectFacultyAssignments(subjectId: string): Promise<SubjectFaculty[]> {
    return await db
      .select()
      .from(subjectFaculty)
      .where(eq(subjectFaculty.subjectId, subjectId));
  }

  async removeFacultyFromSubject(id: string): Promise<void> {
    await db.delete(subjectFaculty).where(eq(subjectFaculty.id, id));
  }

  // Batch operations
  async getAllBatches(): Promise<Batch[]> {
    return await db.select().from(batches).where(eq(batches.isActive, true));
  }

  async getBatchesByDepartment(departmentId: string): Promise<Batch[]> {
    return await db
      .select()
      .from(batches)
      .where(and(eq(batches.departmentId, departmentId), eq(batches.isActive, true)))
      .orderBy(asc(batches.semesterNumber), asc(batches.name));
  }

  async getBatch(id: string): Promise<Batch | undefined> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, id));
    return batch;
  }

  async createBatch(batch: InsertBatch): Promise<Batch> {
    const [newBatch] = await db.insert(batches).values(batch).returning();
    return newBatch;
  }

  async updateBatch(id: string, batch: Partial<InsertBatch>): Promise<Batch> {
    const [updatedBatch] = await db
      .update(batches)
      .set(batch)
      .where(eq(batches.id, id))
      .returning();
    return updatedBatch;
  }

  async deleteBatch(id: string): Promise<void> {
    await db.update(batches).set({ isActive: false }).where(eq(batches.id, id));
  }

  // Scheduling Parameters operations
  async getSchedulingParameters(departmentId: string, academicYearId: string): Promise<SchedulingParameters | undefined> {
    const [parameters] = await db
      .select()
      .from(schedulingParameters)
      .where(and(
        eq(schedulingParameters.departmentId, departmentId),
        eq(schedulingParameters.academicYearId, academicYearId)
      ));
    return parameters;
  }

  async upsertSchedulingParameters(parameters: InsertSchedulingParameters): Promise<SchedulingParameters> {
    const existing = await this.getSchedulingParameters(parameters.departmentId, parameters.academicYearId);
    
    if (existing) {
      const [updated] = await db
        .update(schedulingParameters)
        .set({ ...parameters, updatedAt: new Date() })
        .where(eq(schedulingParameters.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(schedulingParameters).values(parameters).returning();
      return created;
    }
  }

  // Schedule operations
  async getAllSchedules(): Promise<Schedule[]> {
    return await db.select().from(schedules).orderBy(desc(schedules.createdAt));
  }

  async getSchedulesByDepartment(departmentId: string): Promise<Schedule[]> {
    return await db
      .select()
      .from(schedules)
      .where(eq(schedules.departmentId, departmentId))
      .orderBy(desc(schedules.createdAt));
  }

  async getSchedulesByStatus(status: string): Promise<Schedule[]> {
    return await db
      .select()
      .from(schedules)
      .where(eq(schedules.status, status))
      .orderBy(desc(schedules.createdAt));
  }

  async getSchedule(id: string): Promise<Schedule | undefined> {
    const [schedule] = await db.select().from(schedules).where(eq(schedules.id, id));
    return schedule;
  }

  async createSchedule(schedule: InsertSchedule): Promise<Schedule> {
    const [newSchedule] = await db.insert(schedules).values(schedule).returning();
    return newSchedule;
  }

  async updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule> {
    const [updatedSchedule] = await db
      .update(schedules)
      .set({ ...schedule, updatedAt: new Date() })
      .where(eq(schedules.id, id))
      .returning();
    return updatedSchedule;
  }

  async deleteSchedule(id: string): Promise<void> {
    await db.delete(schedules).where(eq(schedules.id, id));
  }

  // Time Slot operations
  async getTimeSlotsBySchedule(scheduleId: string): Promise<TimeSlot[]> {
    return await db
      .select()
      .from(timeSlots)
      .where(eq(timeSlots.scheduleId, scheduleId))
      .orderBy(asc(timeSlots.dayOfWeek), asc(timeSlots.startTime));
  }

  async createTimeSlot(timeSlot: InsertTimeSlot): Promise<TimeSlot> {
    const [newTimeSlot] = await db.insert(timeSlots).values(timeSlot).returning();
    return newTimeSlot;
  }

  async updateTimeSlot(id: string, timeSlot: Partial<InsertTimeSlot>): Promise<TimeSlot> {
    const [updatedTimeSlot] = await db
      .update(timeSlots)
      .set(timeSlot)
      .where(eq(timeSlots.id, id))
      .returning();
    return updatedTimeSlot;
  }

  async deleteTimeSlot(id: string): Promise<void> {
    await db.delete(timeSlots).where(eq(timeSlots.id, id));
  }

  async deleteTimeSlotsBySchedule(scheduleId: string): Promise<void> {
    await db.delete(timeSlots).where(eq(timeSlots.scheduleId, scheduleId));
  }

  // Conflict operations
  async getConflictsBySchedule(scheduleId: string): Promise<Conflict[]> {
    return await db
      .select()
      .from(conflicts)
      .where(eq(conflicts.scheduleId, scheduleId))
      .orderBy(desc(conflicts.severity), desc(conflicts.createdAt));
  }

  async createConflict(conflict: InsertConflict): Promise<Conflict> {
    const [newConflict] = await db.insert(conflicts).values(conflict).returning();
    return newConflict;
  }

  async resolveConflict(id: string, resolution: string): Promise<Conflict> {
    const [resolvedConflict] = await db
      .update(conflicts)
      .set({ isResolved: true, resolution })
      .where(eq(conflicts.id, id))
      .returning();
    return resolvedConflict;
  }

  // Fixed Time Slot operations
  async getFixedTimeSlotsByDepartment(departmentId: string): Promise<FixedTimeSlot[]> {
    return await db
      .select()
      .from(fixedTimeSlots)
      .where(eq(fixedTimeSlots.departmentId, departmentId))
      .orderBy(asc(fixedTimeSlots.dayOfWeek), asc(fixedTimeSlots.startTime));
  }

  async createFixedTimeSlot(fixedTimeSlot: InsertFixedTimeSlot): Promise<FixedTimeSlot> {
    const [newFixedTimeSlot] = await db.insert(fixedTimeSlots).values(fixedTimeSlot).returning();
    return newFixedTimeSlot;
  }

  async deleteFixedTimeSlot(id: string): Promise<void> {
    await db.delete(fixedTimeSlots).where(eq(fixedTimeSlots.id, id));
  }

  // Analytics
  async getDashboardStats(departmentId?: string): Promise<{
    activeSchedules: number;
    roomUtilization: number;
    facultyLoad: number;
    conflictsResolved: number;
  }> {
    // Active schedules count
    const activeSchedulesQuery = departmentId 
      ? db.select({ count: sql<number>`count(*)` }).from(schedules)
          .where(and(eq(schedules.status, 'active'), eq(schedules.departmentId, departmentId)))
      : db.select({ count: sql<number>`count(*)` }).from(schedules)
          .where(eq(schedules.status, 'active'));
    
    const [{ count: activeSchedules }] = await activeSchedulesQuery;

    // Calculate room utilization (simplified - percentage of time slots with classroom assignments)
    const totalSlotsQuery = departmentId
      ? db.select({ count: sql<number>`count(*)` }).from(timeSlots)
          .innerJoin(schedules, eq(timeSlots.scheduleId, schedules.id))
          .where(and(eq(schedules.status, 'active'), eq(schedules.departmentId, departmentId)))
      : db.select({ count: sql<number>`count(*)` }).from(timeSlots)
          .innerJoin(schedules, eq(timeSlots.scheduleId, schedules.id))
          .where(eq(schedules.status, 'active'));

    const assignedSlotsQuery = departmentId
      ? db.select({ count: sql<number>`count(*)` }).from(timeSlots)
          .innerJoin(schedules, eq(timeSlots.scheduleId, schedules.id))
          .where(and(
            eq(schedules.status, 'active'),
            eq(schedules.departmentId, departmentId),
            sql`${timeSlots.classroomId} IS NOT NULL`
          ))
      : db.select({ count: sql<number>`count(*)` }).from(timeSlots)
          .innerJoin(schedules, eq(timeSlots.scheduleId, schedules.id))
          .where(and(
            eq(schedules.status, 'active'),
            sql`${timeSlots.classroomId} IS NOT NULL`
          ));

    const [{ count: totalSlots }] = await totalSlotsQuery;
    const [{ count: assignedSlots }] = await assignedSlotsQuery;
    
    const roomUtilization = totalSlots > 0 ? Math.round((assignedSlots / totalSlots) * 100) : 0;

    // Faculty load calculation (simplified)
    const facultyLoad = 92; // Mock for now

    // Conflicts resolved percentage
    const totalConflictsQuery = departmentId
      ? db.select({ count: sql<number>`count(*)` }).from(conflicts)
          .innerJoin(schedules, eq(conflicts.scheduleId, schedules.id))
          .where(eq(schedules.departmentId, departmentId))
      : db.select({ count: sql<number>`count(*)` }).from(conflicts);

    const resolvedConflictsQuery = departmentId
      ? db.select({ count: sql<number>`count(*)` }).from(conflicts)
          .innerJoin(schedules, eq(conflicts.scheduleId, schedules.id))
          .where(and(eq(schedules.departmentId, departmentId), eq(conflicts.isResolved, true)))
      : db.select({ count: sql<number>`count(*)` }).from(conflicts)
          .where(eq(conflicts.isResolved, true));

    const [{ count: totalConflicts }] = await totalConflictsQuery;
    const [{ count: resolvedConflicts }] = await resolvedConflictsQuery;
    
    const conflictsResolved = totalConflicts > 0 ? Math.round((resolvedConflicts / totalConflicts) * 100) : 100;

    return {
      activeSchedules,
      roomUtilization,
      facultyLoad,
      conflictsResolved,
    };
  }
}

export const storage = new DatabaseStorage();
