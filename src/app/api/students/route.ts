import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createStudentSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";
import { hashPassword } from "@/lib/auth";

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const departmentId = searchParams.get("departmentId");
  const semester = searchParams.get("semester");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { user: { name: { contains: search, mode: "insensitive" } } },
      { rollNumber: { contains: search, mode: "insensitive" } },
    ];
  }
  if (departmentId) where.departmentId = departmentId;
  if (semester) where.semester = parseInt(semester);

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { name: true, email: true, isActive: true } },
        department: { select: { name: true, code: true } },
        rfidCards: { where: { isActive: true }, select: { uid: true } },
      },
      orderBy: { rollNumber: "asc" },
    }),
    prisma.student.count({ where }),
  ]);

  return apiSuccess({ students, total, page, limit });
}, ["ADMIN"]);

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const { name, email, rollNumber, departmentId, semester, year } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return apiError("Email already in use", 409, "DUPLICATE_EMAIL");

  const existingRoll = await prisma.student.findUnique({ where: { rollNumber } });
  if (existingRoll) return apiError("Roll number already in use", 409, "DUPLICATE_ROLL");

  const defaultPassword = await hashPassword("password123");
  const user = await prisma.user.create({
    data: { name, email, passwordHash: defaultPassword, role: "STUDENT" },
  });

  const student = await prisma.student.create({
    data: { userId: user.id, rollNumber, departmentId, semester, year },
    include: { user: { select: { name: true, email: true } }, department: { select: { name: true } } },
  });

  return NextResponse.json({ success: true, student }, { status: 201 });
}, ["ADMIN"]);
