import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createSubjectSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url);
  const departmentId = searchParams.get("departmentId");
  const semester = searchParams.get("semester");

  const where: Record<string, unknown> = {};
  if (departmentId) where.departmentId = departmentId;
  if (semester) where.semester = parseInt(semester);

  const subjects = await prisma.subject.findMany({
    where,
    include: {
      department: { select: { name: true, code: true } },
      _count: { select: { enrollments: true, sessions: true } },
    },
    orderBy: { code: "asc" },
  });
  return apiSuccess({ subjects });
});

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createSubjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.subject.findUnique({
    where: { code_departmentId: { code: parsed.data.code, departmentId: parsed.data.departmentId } },
  });
  if (existing) return apiError("Subject code already exists in this department", 409);

  const subject = await prisma.subject.create({ data: parsed.data });
  return NextResponse.json({ success: true, subject }, { status: 201 });
}, ["ADMIN"]);
