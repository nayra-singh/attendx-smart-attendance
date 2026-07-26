import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createSessionSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req, user) => {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const subjectId = searchParams.get("subjectId");
  const facultyId = searchParams.get("facultyId");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (subjectId) where.subjectId = subjectId;

  if (user.role === "FACULTY") {
    const faculty = await prisma.faculty.findUnique({ where: { userId: user.id } });
    if (faculty) where.facultyId = faculty.id;
  }
  if (facultyId) where.facultyId = facultyId;

  const sessions = await prisma.classSession.findMany({
    where,
    include: {
      subject: { select: { name: true, code: true } },
      faculty: { include: { user: { select: { name: true } } } },
      device: { select: { name: true, location: true } },
      _count: { select: { attendances: true } },
    },
    orderBy: { startTime: "desc" },
    take: 100,
  });

  return apiSuccess({ sessions });
}, ["ADMIN", "FACULTY"]);

export const POST = withAuth(async (req, user) => {
  const body = await req.json();
  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const faculty = await prisma.faculty.findUnique({ where: { userId: user.id } });
  if (!faculty) return apiError("Faculty profile not found", 404);

  const device = await prisma.device.findUnique({ where: { id: parsed.data.deviceId } });
  if (!device || !device.isActive) return apiError("Device not found or inactive", 400);

  // Close any existing active sessions for this faculty
  await prisma.classSession.updateMany({
    where: { facultyId: faculty.id, status: "ACTIVE" },
    data: { status: "COMPLETED", endTime: new Date() },
  });

  const session = await prisma.classSession.create({
    data: {
      subjectId: parsed.data.subjectId,
      facultyId: faculty.id,
      deviceId: parsed.data.deviceId,
      startTime: new Date(),
      status: "ACTIVE",
    },
    include: {
      subject: { select: { name: true, code: true } },
      device: { select: { name: true, location: true } },
    },
  });

  return NextResponse.json({ success: true, session }, { status: 201 });
}, ["FACULTY"]);
