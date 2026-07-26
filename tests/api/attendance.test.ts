import { describe, it, expect } from "vitest";
import { deviceAttendanceSchema } from "../../src/schemas";

describe("Attendance API validation", () => {
  it("should accept valid attendance request", () => {
    const result = deviceAttendanceSchema.safeParse({
      rfidUid: "A1B2C3D4",
      deviceId: "ATTEND-001",
    });
    expect(result.success).toBe(true);
  });

  it("should reject missing rfidUid", () => {
    const result = deviceAttendanceSchema.safeParse({
      deviceId: "ATTEND-001",
    });
    expect(result.success).toBe(false);
  });

  it("should reject missing deviceId", () => {
    const result = deviceAttendanceSchema.safeParse({
      rfidUid: "A1B2C3D4",
    });
    expect(result.success).toBe(false);
  });

  it("should reject empty strings", () => {
    const result = deviceAttendanceSchema.safeParse({
      rfidUid: "",
      deviceId: "ATTEND-001",
    });
    expect(result.success).toBe(false);
  });
});
