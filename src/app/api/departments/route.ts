import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createDepartmentSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async () => {
  const departments = await prisma.department.findMany({
    include: { _count: { select: { students: true, faculties: true, subjects: true } } },
    orderBy: { name: "asc" },
  });
  return apiSuccess({ departments });
});

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createDepartmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.department.findFirst({
    where: { OR: [{ name: parsed.data.name }, { code: parsed.data.code }] },
  });
  if (existing) return apiError("Department name or code already exists", 409);

  const department = await prisma.department.create({ data: parsed.data });
  return NextResponse.json({ success: true, department }, { status: 201 });
}, ["ADMIN"]);
