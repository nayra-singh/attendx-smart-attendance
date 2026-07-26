import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateDepartmentSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateDepartmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const department = await prisma.department.findUnique({ where: { id } });
  if (!department) return apiError("Department not found", 404);

  const updated = await prisma.department.update({ where: { id }, data: parsed.data });
  return apiSuccess({ department: updated });
}, ["ADMIN"]);

export const DELETE = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  await prisma.department.delete({ where: { id } });
  return apiSuccess({ message: "Department deleted" });
}, ["ADMIN"]);
