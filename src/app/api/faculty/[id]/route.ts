import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateFacultySchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const faculty = await prisma.faculty.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, isActive: true } },
      department: { select: { id: true, name: true, code: true } },
      sessions: {
        include: { subject: { select: { name: true } } },
        orderBy: { startTime: "desc" },
        take: 50,
      },
    },
  });
  if (!faculty) return apiError("Faculty not found", 404);
  return apiSuccess({ faculty });
}, ["ADMIN"]);

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateFacultySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const faculty = await prisma.faculty.findUnique({ where: { id } });
  if (!faculty) return apiError("Faculty not found", 404);

  if (parsed.data.name || parsed.data.email) {
    await prisma.user.update({
      where: { id: faculty.userId },
      data: { name: parsed.data.name, email: parsed.data.email },
    });
  }
  if (parsed.data.departmentId) {
    await prisma.faculty.update({ where: { id }, data: { departmentId: parsed.data.departmentId } });
  }
  return apiSuccess({ message: "Faculty updated" });
}, ["ADMIN"]);

export const DELETE = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const faculty = await prisma.faculty.findUnique({ where: { id } });
  if (!faculty) return apiError("Faculty not found", 404);

  await prisma.user.update({ where: { id: faculty.userId }, data: { isActive: false } });
  return apiSuccess({ message: "Faculty deactivated" });
}, ["ADMIN"]);
