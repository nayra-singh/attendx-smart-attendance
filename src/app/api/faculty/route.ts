import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createFacultySchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";
import { hashPassword } from "@/lib/auth";

export const GET = withAuth(async () => {
  const faculty = await prisma.faculty.findMany({
    include: {
      user: { select: { name: true, email: true, isActive: true } },
      department: { select: { name: true, code: true } },
    },
    orderBy: { employeeId: "asc" },
  });
  return apiSuccess({ faculty });
}, ["ADMIN"]);

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createFacultySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const { name, email, employeeId, departmentId } = parsed.data;
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) return apiError("Email already in use", 409);

  const existingEmp = await prisma.faculty.findUnique({ where: { employeeId } });
  if (existingEmp) return apiError("Employee ID already in use", 409);

  const passwordHash = await hashPassword("password123");
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: "FACULTY" },
  });

  const facultyMember = await prisma.faculty.create({
    data: { userId: user.id, employeeId, departmentId },
    include: { user: { select: { name: true, email: true } }, department: { select: { name: true } } },
  });

  return NextResponse.json({ success: true, faculty: facultyMember }, { status: 201 });
}, ["ADMIN"]);
