import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  decimal,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("user"), // admin, coordinator, faculty
  department: varchar("department"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Departments
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  code: varchar("code").notNull().unique(),
  headOfDepartment: varchar("head_of_department"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Academic Years
export const academicYears = pgTable("academic_years", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  year: varchar("year").notNull().unique(), // e.g., "2024-2025"
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Semesters
export const semesters = pgTable("semesters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  number: integer("number").notNull(), // 1-8
  name: varchar("name").notNull(), // e.g., "Semester 5"
  academicYearId: varchar("academic_year_id").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Classrooms
export const classrooms = pgTable("classrooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  capacity: integer("capacity").notNull(),
  type: varchar("type").notNull(), // lecture_hall, lab, seminar_room
  building: varchar("building"),
  floor: integer("floor"),
  hasProjector: boolean("has_projector").default(false),
  hasAirConditioning: boolean("has_air_conditioning").default(false),
  hasWhiteboard: boolean("has_whiteboard").default(true),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Faculty
export const faculty = pgTable("faculty", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  employeeId: varchar("employee_id").unique(),
  departmentId: varchar("department_id").notNull(),
  specialization: text("specialization"),
  maxHoursPerWeek: integer("max_hours_per_week").default(20),
  averageLeaveDaysPerMonth: integer("average_leave_days_per_month").default(2),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  code: varchar("code").notNull().unique(),
  credits: integer("credits").notNull(),
  hoursPerWeek: integer("hours_per_week").notNull(),
  departmentId: varchar("department_id").notNull(),
  semesterNumber: integer("semester_number").notNull(),
  roomType: varchar("room_type").notNull(), // lecture_hall, lab, seminar_room
  requiresLab: boolean("requires_lab").default(false),
  isElective: boolean("is_elective").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subject Faculty Assignment
export const subjectFaculty = pgTable("subject_faculty", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").notNull(),
  facultyId: varchar("faculty_id").notNull(),
  isPrimary: boolean("is_primary").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Student Batches
export const batches = pgTable("batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  departmentId: varchar("department_id").notNull(),
  semesterNumber: integer("semester_number").notNull(),
  academicYearId: varchar("academic_year_id").notNull(),
  strength: integer("strength").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Scheduling Parameters
export const schedulingParameters = pgTable("scheduling_parameters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  departmentId: varchar("department_id").notNull(),
  academicYearId: varchar("academic_year_id").notNull(),
  maxClassesPerDay: integer("max_classes_per_day").default(8),
  minBreakBetweenClasses: integer("min_break_between_classes").default(10), // minutes
  startTime: varchar("start_time").default("09:00"),
  endTime: varchar("end_time").default("17:00"),
  classDuration: integer("class_duration").default(60), // minutes
  lunchBreakDuration: integer("lunch_break_duration").default(60), // minutes
  lunchBreakStart: varchar("lunch_break_start").default("12:00"),
  workingDays: text("working_days").default("monday,tuesday,wednesday,thursday,friday"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Timetable Templates/Schedules
export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  departmentId: varchar("department_id").notNull(),
  semesterNumber: integer("semester_number").notNull(),
  academicYearId: varchar("academic_year_id").notNull(),
  batchId: varchar("batch_id").notNull(),
  generatedBy: varchar("generated_by").notNull(),
  optimizationScore: decimal("optimization_score", { precision: 3, scale: 1 }),
  roomUtilization: integer("room_utilization"), // percentage
  facultyLoadBalance: integer("faculty_load_balance"), // percentage
  conflictCount: integer("conflict_count").default(0),
  status: varchar("status").notNull().default("draft"), // draft, pending_approval, approved, rejected, active
  submittedAt: timestamp("submitted_at"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  rejectionReason: text("rejection_reason"),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual Time Slots
export const timeSlots = pgTable("time_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").notNull(),
  dayOfWeek: varchar("day_of_week").notNull(), // monday, tuesday, etc.
  startTime: varchar("start_time").notNull(), // HH:MM format
  endTime: varchar("end_time").notNull(), // HH:MM format
  subjectId: varchar("subject_id"),
  facultyId: varchar("faculty_id"),
  classroomId: varchar("classroom_id"),
  batchId: varchar("batch_id").notNull(),
  isBreak: boolean("is_break").default(false),
  breakType: varchar("break_type"), // lunch, short_break
  createdAt: timestamp("created_at").defaultNow(),
});

// Conflicts Log
export const conflicts = pgTable("conflicts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").notNull(),
  type: varchar("type").notNull(), // faculty_overlap, room_overlap, batch_overlap
  description: text("description").notNull(),
  severity: varchar("severity").notNull(), // low, medium, high, critical
  timeSlot1Id: varchar("time_slot_1_id"),
  timeSlot2Id: varchar("time_slot_2_id"),
  isResolved: boolean("is_resolved").default(false),
  resolution: text("resolution"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fixed Time Slots (for special classes)
export const fixedTimeSlots = pgTable("fixed_time_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  departmentId: varchar("department_id").notNull(),
  subjectId: varchar("subject_id"),
  facultyId: varchar("faculty_id"),
  classroomId: varchar("classroom_id"),
  dayOfWeek: varchar("day_of_week").notNull(),
  startTime: varchar("start_time").notNull(),
  endTime: varchar("end_time").notNull(),
  isRecurring: boolean("is_recurring").default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  faculty: one(faculty, {
    fields: [users.id],
    references: [faculty.userId],
  }),
  generatedSchedules: many(schedules, { relationName: "generatedBy" }),
  approvedSchedules: many(schedules, { relationName: "approvedBy" }),
}));

export const departmentsRelations = relations(departments, ({ many, one }) => ({
  faculty: many(faculty),
  subjects: many(subjects),
  batches: many(batches),
  schedules: many(schedules),
  schedulingParameters: many(schedulingParameters),
  fixedTimeSlots: many(fixedTimeSlots),
  headOfDepartmentUser: one(users, {
    fields: [departments.headOfDepartment],
    references: [users.id],
  }),
}));

export const facultyRelations = relations(faculty, ({ one, many }) => ({
  user: one(users, {
    fields: [faculty.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [faculty.departmentId],
    references: [departments.id],
  }),
  subjectFaculty: many(subjectFaculty),
  timeSlots: many(timeSlots),
  fixedTimeSlots: many(fixedTimeSlots),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  department: one(departments, {
    fields: [subjects.departmentId],
    references: [departments.id],
  }),
  subjectFaculty: many(subjectFaculty),
  timeSlots: many(timeSlots),
  fixedTimeSlots: many(fixedTimeSlots),
}));

export const subjectFacultyRelations = relations(subjectFaculty, ({ one }) => ({
  subject: one(subjects, {
    fields: [subjectFaculty.subjectId],
    references: [subjects.id],
  }),
  faculty: one(faculty, {
    fields: [subjectFaculty.facultyId],
    references: [faculty.id],
  }),
}));

export const batchesRelations = relations(batches, ({ one, many }) => ({
  department: one(departments, {
    fields: [batches.departmentId],
    references: [departments.id],
  }),
  academicYear: one(academicYears, {
    fields: [batches.academicYearId],
    references: [academicYears.id],
  }),
  schedules: many(schedules),
  timeSlots: many(timeSlots),
}));

export const schedulesRelations = relations(schedules, ({ one, many }) => ({
  department: one(departments, {
    fields: [schedules.departmentId],
    references: [departments.id],
  }),
  academicYear: one(academicYears, {
    fields: [schedules.academicYearId],
    references: [academicYears.id],
  }),
  batch: one(batches, {
    fields: [schedules.batchId],
    references: [batches.id],
  }),
  generatedByUser: one(users, {
    fields: [schedules.generatedBy],
    references: [users.id],
    relationName: "generatedBy",
  }),
  approvedByUser: one(users, {
    fields: [schedules.approvedBy],
    references: [users.id],
    relationName: "approvedBy",
  }),
  timeSlots: many(timeSlots),
  conflicts: many(conflicts),
}));

export const timeSlotsRelations = relations(timeSlots, ({ one }) => ({
  schedule: one(schedules, {
    fields: [timeSlots.scheduleId],
    references: [schedules.id],
  }),
  subject: one(subjects, {
    fields: [timeSlots.subjectId],
    references: [subjects.id],
  }),
  faculty: one(faculty, {
    fields: [timeSlots.facultyId],
    references: [faculty.id],
  }),
  classroom: one(classrooms, {
    fields: [timeSlots.classroomId],
    references: [classrooms.id],
  }),
  batch: one(batches, {
    fields: [timeSlots.batchId],
    references: [batches.id],
  }),
}));

export const conflictsRelations = relations(conflicts, ({ one }) => ({
  schedule: one(schedules, {
    fields: [conflicts.scheduleId],
    references: [schedules.id],
  }),
  timeSlot1: one(timeSlots, {
    fields: [conflicts.timeSlot1Id],
    references: [timeSlots.id],
    relationName: "timeSlot1",
  }),
  timeSlot2: one(timeSlots, {
    fields: [conflicts.timeSlot2Id],
    references: [timeSlots.id],
    relationName: "timeSlot2",
  }),
}));

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
  createdAt: true,
});

export const insertAcademicYearSchema = createInsertSchema(academicYears).omit({
  id: true,
  createdAt: true,
});

export const insertSemesterSchema = createInsertSchema(semesters).omit({
  id: true,
  createdAt: true,
});

export const insertClassroomSchema = createInsertSchema(classrooms).omit({
  id: true,
  createdAt: true,
});

export const insertFacultySchema = createInsertSchema(faculty).omit({
  id: true,
  createdAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertSubjectFacultySchema = createInsertSchema(subjectFaculty).omit({
  id: true,
  createdAt: true,
});

export const insertBatchSchema = createInsertSchema(batches).omit({
  id: true,
  createdAt: true,
});

export const insertSchedulingParametersSchema = createInsertSchema(schedulingParameters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScheduleSchema = createInsertSchema(schedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTimeSlotSchema = createInsertSchema(timeSlots).omit({
  id: true,
  createdAt: true,
});

export const insertConflictSchema = createInsertSchema(conflicts).omit({
  id: true,
  createdAt: true,
});

export const insertFixedTimeSlotSchema = createInsertSchema(fixedTimeSlots).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type AcademicYear = typeof academicYears.$inferSelect;
export type InsertAcademicYear = z.infer<typeof insertAcademicYearSchema>;
export type Semester = typeof semesters.$inferSelect;
export type InsertSemester = z.infer<typeof insertSemesterSchema>;
export type Classroom = typeof classrooms.$inferSelect;
export type InsertClassroom = z.infer<typeof insertClassroomSchema>;
export type Faculty = typeof faculty.$inferSelect;
export type InsertFaculty = z.infer<typeof insertFacultySchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type SubjectFaculty = typeof subjectFaculty.$inferSelect;
export type InsertSubjectFaculty = z.infer<typeof insertSubjectFacultySchema>;
export type Batch = typeof batches.$inferSelect;
export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type SchedulingParameters = typeof schedulingParameters.$inferSelect;
export type InsertSchedulingParameters = z.infer<typeof insertSchedulingParametersSchema>;
export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type TimeSlot = typeof timeSlots.$inferSelect;
export type InsertTimeSlot = z.infer<typeof insertTimeSlotSchema>;
export type Conflict = typeof conflicts.$inferSelect;
export type InsertConflict = z.infer<typeof insertConflictSchema>;
export type FixedTimeSlot = typeof fixedTimeSlots.$inferSelect;
export type InsertFixedTimeSlot = z.infer<typeof insertFixedTimeSlotSchema>;
