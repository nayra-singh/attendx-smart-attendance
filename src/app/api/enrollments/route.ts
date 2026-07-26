import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createEnrollmentSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  const subjectId = searchParams.get("subjectId");

  const where: Record<string, unknown> = {};
  if (studentId) where.studentId = studentId;
  if (subjectId) where.subjectId = subjectId;

  const enrollments = await prisma.enrollment.findMany({
    where,
    include: {
      student: { include: { user: { select: { name: true } } } },
      subject: { select: { name: true, code: true } },
    },
  });
  return apiSuccess({ enrollments });
});

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createEnrollmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.enrollment.findUnique({
    where: {
      studentId_subjectId_academicYear: {
        studentId: parsed.data.studentId,
        subjectId: parsed.data.subjectId,
        academicYear: parsed.data.academicYear,
      },
    },
  });
  if (existing) return apiError("Student already enrolled in this subject for this academic year", 409);

  const enrollment = await prisma.enrollment.create({
    data: parsed.data,
    include: {
      student: { include: { user: { select: { name: true } } } },
      subject: { select: { name: true, code: true } },
    },
  });

  return NextResponse.json({ success: true, enrollment }, { status: 201 });
}, ["ADMIN"]);
