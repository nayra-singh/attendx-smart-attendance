import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiSuccess, apiError } from "@/lib/utils";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } }, department: { select: { name: true } } },
  });
  if (!student) return apiError("Student not found", 404);

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: id },
    include: { subject: { select: { id: true, name: true, code: true, semester: true } } },
  });

  const subjectWise: Array<{ subject: string; code: string; present: number; total: number; percentage: number }> = [];
  let totalPresent = 0;
  let totalSessions = 0;

  for (const enrollment of enrollments) {
    const sessions = await prisma.classSession.findMany({
      where: { subjectId: enrollment.subjectId },
      select: { id: true },
    });
    const sessionIds = sessions.map((s) => s.id);
    const present = await prisma.attendance.count({
      where: { studentId: id, sessionId: { in: sessionIds }, status: "PRESENT" },
    });
    const total = sessionIds.length;
    totalPresent += present;
    totalSessions += total;
    subjectWise.push({
      subject: enrollment.subject.name,
      code: enrollment.subject.code,
      present,
      total,
      percentage: total > 0 ? Math.round((present / total) * 100) : 0,
    });
  }

  const overallPercentage = totalSessions > 0 ? Math.round((totalPresent / totalSessions) * 100) : 0;

  return apiSuccess({
    student: { name: student.user.name, email: student.user.email, rollNumber: student.rollNumber, department: student.department.name },
    overall: { present: totalPresent, total: totalSessions, percentage: overallPercentage },
    subjectWise,
  });
}, ["ADMIN", "FACULTY", "STUDENT"]);
