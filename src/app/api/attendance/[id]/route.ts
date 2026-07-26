import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateAttendanceSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateAttendanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const record = await prisma.attendance.findUnique({ where: { id } });
  if (!record) return apiError("Attendance record not found", 404);

  const updated = await prisma.attendance.update({
    where: { id },
    data: { status: parsed.data.status, reason: parsed.data.reason, correctedById: user.id, correctedAt: new Date() },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "ATTENDANCE_CORRECTED",
      entityType: "Attendance",
      entityId: id,
      metadata: { oldStatus: record.status, newStatus: parsed.data.status, reason: parsed.data.reason },
    },
  });

  return apiSuccess({ attendance: updated });
}, ["ADMIN", "FACULTY"]);
