import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deviceAttendanceSchema } from "@/schemas";
import { hashDeviceKey } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = deviceAttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Validation error", code: "VALIDATION_ERROR" },
        { status: 422 }
      );
    }

    const { rfidUid, deviceId } = parsed.data;

    // 1. Authenticate device via X-API-Key header
    const apiKey = request.headers.get("X-API-Key");
    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Missing API key", code: "DEVICE_UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const keyHash = hashDeviceKey(apiKey);
    const device = await prisma.device.findUnique({ where: { deviceIdentifier: deviceId } });
    if (!device || device.apiKeyHash !== keyHash) {
      return NextResponse.json(
        { success: false, message: "Invalid device credentials", code: "DEVICE_UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // 2. Check device is active
    if (!device.isActive) {
      return NextResponse.json(
        { success: false, message: "Device is inactive", code: "DEVICE_INACTIVE" },
        { status: 403 }
      );
    }

    // 3. Update device last seen
    await prisma.device.update({ where: { id: device.id }, data: { lastSeenAt: new Date() } });

    // 4. Find RFID card
    const rfidCard = await prisma.rFIDCard.findUnique({ where: { uid: rfidUid } });
    if (!rfidCard) {
      return NextResponse.json(
        { success: false, message: "RFID card is not registered", code: "CARD_NOT_REGISTERED" },
        { status: 404 }
      );
    }

    if (!rfidCard.isActive) {
      return NextResponse.json(
        { success: false, message: "RFID card is inactive", code: "CARD_INACTIVE" },
        { status: 403 }
      );
    }

    if (!rfidCard.studentId) {
      return NextResponse.json(
        { success: false, message: "RFID card not assigned to any student", code: "CARD_NOT_ASSIGNED" },
        { status: 403 }
      );
    }

    // 5. Find student
    const student = await prisma.student.findUnique({
      where: { id: rfidCard.studentId },
      include: { user: { select: { name: true, isActive: true } } },
    });
    if (!student || !student.user.isActive) {
      return NextResponse.json(
        { success: false, message: "Student not found or inactive", code: "STUDENT_INACTIVE" },
        { status: 403 }
      );
    }

    // 6. Find active session for this device
    const activeSession = await prisma.classSession.findFirst({
      where: { deviceId: device.id, status: "ACTIVE" },
    });
    if (!activeSession) {
      return NextResponse.json(
        { success: false, message: "No active attendance session for this device", code: "NO_ACTIVE_SESSION" },
        { status: 400 }
      );
    }

    // 7. Check enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_subjectId_academicYear: {
          studentId: student.id,
          subjectId: activeSession.subjectId,
          academicYear: new Date().getFullYear() + "-" + (new Date().getFullYear() + 1),
        },
      },
    });
    if (!enrollment) {
      return NextResponse.json(
        { success: false, message: "Student is not enrolled in this subject", code: "STUDENT_NOT_ENROLLED" },
        { status: 403 }
      );
    }

    // 8. Check duplicate attendance
    const existingAttendance = await prisma.attendance.findUnique({
      where: { studentId_sessionId: { studentId: student.id, sessionId: activeSession.id } },
    });
    if (existingAttendance) {
      return NextResponse.json(
        { success: false, message: "Attendance already recorded for this session", code: "ALREADY_MARKED" },
        { status: 409 }
      );
    }

    // 9. Record attendance
    const attendance = await prisma.attendance.create({
      data: {
        studentId: student.id,
        sessionId: activeSession.id,
        status: "PRESENT",
        source: "RFID",
        deviceId: device.id,
        markedAt: new Date(),
      },
    });

    // 10. Audit log
    await prisma.auditLog.create({
      data: {
        userId: student.userId,
        action: "ATTENDANCE_MARKED",
        entityType: "Attendance",
        entityId: attendance.id,
        metadata: { sessionId: activeSession.id, deviceId: device.id, source: "RFID" },
      },
    });

    return NextResponse.json({
      success: true,
      code: "ATTENDANCE_MARKED",
      message: "Attendance marked successfully",
      student: { name: student.user.name, rollNumber: student.rollNumber },
    });
  } catch (error) {
    console.error("Device attendance error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
