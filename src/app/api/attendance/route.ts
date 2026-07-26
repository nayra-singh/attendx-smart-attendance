import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiSuccess, apiError } from "@/lib/utils";

export const GET = withAuth(async (req, user) => {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  const studentId = searchParams.get("studentId");
  const subjectId = searchParams.get("subjectId");
  const status = searchParams.get("status");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (sessionId) where.sessionId = sessionId;
  if (studentId) where.studentId = studentId;
  if (status) where.status = status;
  if (from || to) {
    where.markedAt = {};
    if (from) (where.markedAt as Record<string, unknown>).gte = new Date(from);
    if (to) (where.markedAt as Record<string, unknown>).lte = new Date(to);
  }

  if (user.role === "STUDENT") {
    const student = await prisma.student.findUnique({ where: { userId: user.id } });
    if (!student) return apiError("Student profile not found", 404);
    where.studentId = student.id;
  }

  if (subjectId) {
    const sessions = await prisma.classSession.findMany({ where: { subjectId }, select: { id: true } });
    where.sessionId = { in: sessions.map((s) => s.id) };
  }

  const [attendance, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      skip,
      take: limit,
      include: {
        student: { include: { user: { select: { name: true } } }, select: { rollNumber: true, user: { select: { name: true } } } },
        session: { include: { subject: { select: { name: true, code: true } } } },
      },
      orderBy: { markedAt: "desc" },
    }),
    prisma.attendance.count({ where }),
  ]);

  return apiSuccess({ attendance, total, page, limit });
}, ["ADMIN", "FACULTY", "STUDENT"]);
