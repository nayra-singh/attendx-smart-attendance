import { describe, it, expect } from "vitest";
import { createStudentSchema, createFacultySchema, createDepartmentSchema, createSubjectSchema } from "../../src/schemas";

describe("RBAC Schema Validation", () => {
  describe("Student creation", () => {
    it("should validate valid student data", () => {
      const result = createStudentSchema.safeParse({
        name: "Test Student",
        email: "test@example.com",
        rollNumber: "TEST001",
        departmentId: "dept-id",
        semester: 5,
        year: 3,
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid semester", () => {
      const result = createStudentSchema.safeParse({
        name: "Test",
        email: "test@example.com",
        rollNumber: "TEST001",
        departmentId: "dept-id",
        semester: 0,
        year: 3,
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid email", () => {
      const result = createStudentSchema.safeParse({
        name: "Test",
        email: "not-an-email",
        rollNumber: "TEST001",
        departmentId: "dept-id",
        semester: 5,
        year: 3,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Faculty creation", () => {
    it("should validate valid faculty data", () => {
      const result = createFacultySchema.safeParse({
        name: "Dr. Test",
        email: "dr.test@university.edu",
        employeeId: "FAC-100",
        departmentId: "dept-id",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Department creation", () => {
    it("should validate valid department", () => {
      const result = createDepartmentSchema.safeParse({
        name: "Computer Science",
        code: "CS",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Subject creation", () => {
    it("should validate valid subject", () => {
      const result = createSubjectSchema.safeParse({
        name: "Data Structures",
        code: "CS201",
        departmentId: "dept-id",
        semester: 3,
      });
      expect(result.success).toBe(true);
    });
  });
});
