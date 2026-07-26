import { z } from "zod";
import { sanitize } from "../lib/sanitize";

export const loginSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1),
});

function nameField() {
  return z.string().min(1).max(200).transform((v) => sanitize(v));
}

function codeField() {
  return z.string().min(1).max(20).transform((v) => sanitize(v));
}

function idField() {
  return z.string().min(1);
}

export const createStudentSchema = z.object({
  name: nameField(),
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  rollNumber: z.string().min(1).max(50).transform((v) => sanitize(v)),
  departmentId: idField(),
  semester: z.number().int().min(1).max(12),
  year: z.number().int().min(1).max(6),
});

export const updateStudentSchema = createStudentSchema.partial();

export const createFacultySchema = z.object({
  name: nameField(),
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  employeeId: z.string().min(1).max(50).transform((v) => sanitize(v)),
  departmentId: idField(),
});

export const updateFacultySchema = createFacultySchema.partial();

export const createDepartmentSchema = z.object({
  name: nameField(),
  code: codeField(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export const createSubjectSchema = z.object({
  name: nameField(),
  code: codeField(),
  departmentId: idField(),
  semester: z.number().int().min(1).max(12),
});

export const updateSubjectSchema = createSubjectSchema.partial();

export const createEnrollmentSchema = z.object({
  studentId: idField(),
  subjectId: idField(),
  academicYear: z.string().min(1).max(20).transform((v) => sanitize(v)),
  semester: z.number().int().min(1).max(12),
});

export const createDeviceSchema = z.object({
  name: nameField(),
  deviceIdentifier: z.string().min(1).max(50),
  location: z.string().max(200).optional().transform((v) => v ? sanitize(v) : v),
});

export const updateDeviceSchema = z.object({
  name: z.string().min(1).max(200).optional().transform((v) => v ? sanitize(v) : v),
  location: z.string().max(200).optional().transform((v) => v ? sanitize(v) : v),
  isActive: z.boolean().optional(),
});

export const registerRfidSchema = z.object({
  studentId: idField(),
  uid: z.string().min(1).max(50),
});

export const createSessionSchema = z.object({
  subjectId: idField(),
  deviceId: idField(),
});

export const updateAttendanceSchema = z.object({
  status: z.enum(["PRESENT", "ABSENT", "LATE"]),
  reason: z.string().max(500).optional().transform((v) => v ? sanitize(v) : v),
});

export const deviceAttendanceSchema = z.object({
  rfidUid: z.string().min(1).max(50),
  deviceId: z.string().min(1).max(50),
});
