import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateStudentSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";
import { NextResponse } from "next/server";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, isActive: true } },
      department: { select: { id: true, name: true, code: true } },
      rfidCards: { select: { id: true, uid: true, isActive: true, issuedAt: true, revokedAt: true } },
      enrollments: {
        include: { subject: { select: { id: true, name: true, code: true, semester: true } } },
      },
      attendances: {
        include: { session: { select: { id: true, startTime: true, status: true } } },
        orderBy: { markedAt: "desc" },
        take: 100,
      },
    },
  });
  if (!student) return apiError("Student not found", 404);
  return apiSuccess({ student });
}, ["ADMIN"]);

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.student.findUnique({ where: { id } });
  if (!existing) return apiError("Student not found", 404);

  if (parsed.data.email) {
    const emailExists = await prisma.user.findFirst({ where: { email: parsed.data.email, id: { not: existing.userId } } });
    if (emailExists) return apiError("Email already in use", 409);
  }
  if (parsed.data.rollNumber && parsed.data.rollNumber !== existing.rollNumber) {
    const rollExists = await prisma.student.findUnique({ where: { rollNumber: parsed.data.rollNumber } });
    if (rollExists) return apiError("Roll number already in use", 409);
  }

  if (parsed.data.name || parsed.data.email) {
    await prisma.user.update({
      where: { id: existing.userId },
      data: { name: parsed.data.name, email: parsed.data.email },
    });
  }

  const student = await prisma.student.update({
    where: { id },
    data: {
      departmentId: parsed.data.departmentId,
      semester: parsed.data.semester,
      year: parsed.data.year,
      rollNumber: parsed.data.rollNumber,
    },
  });
  return apiSuccess({ student });
}, ["ADMIN"]);

export const DELETE = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) return apiError("Student not found", 404);

  await prisma.user.update({ where: { id: student.userId }, data: { isActive: false } });
  return apiSuccess({ message: "Student deactivated" });
}, ["ADMIN"]);
