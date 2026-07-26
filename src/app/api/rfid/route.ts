import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { registerRfidSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  const where: Record<string, unknown> = {};
  if (studentId) where.studentId = studentId;

  const cards = await prisma.rFIDCard.findMany({
    where,
    include: { student: { include: { user: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return apiSuccess({ cards });
}, ["ADMIN"]);

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = registerRfidSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const { studentId, uid } = parsed.data;

  const existingUid = await prisma.rFIDCard.findUnique({ where: { uid } });
  if (existingUid) {
    if (existingUid.isActive) return apiError("RFID UID already registered and active", 409, "DUPLICATE_UID");
    // Reassign
    if (existingUid.studentId) {
      await prisma.rFIDCard.update({
        where: { id: existingUid.id },
        data: { isActive: false, revokedAt: new Date() },
      });
    }
    const card = await prisma.rFIDCard.update({
      where: { id: existingUid.id },
      data: { studentId, isActive: true, issuedAt: new Date(), revokedAt: null },
      include: { student: { include: { user: { select: { name: true } } } } },
    });
    return apiSuccess({ card });
  }

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return apiError("Student not found", 404);

  await prisma.rFIDCard.updateMany({
    where: { studentId, isActive: true },
    data: { isActive: false, revokedAt: new Date() },
  });

  const card = await prisma.rFIDCard.create({
    data: { uid, studentId, isActive: true, issuedAt: new Date() },
    include: { student: { include: { user: { select: { name: true } } } } },
  });

  return NextResponse.json({ success: true, card }, { status: 201 });
}, ["ADMIN"]);
