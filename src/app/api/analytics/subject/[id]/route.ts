import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiSuccess, apiError } from "@/lib/utils";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const subject = await prisma.subject.findUnique({
    where: { id },
    include: { department: { select: { name: true } } },
  });
  if (!subject) return apiError("Subject not found", 404);

  const enrollments = await prisma.enrollment.findMany({
    where: { subjectId: id },
    include: { student: { include: { user: { select: { name: true } } } } },
  });

  const sessions = await prisma.classSession.findMany({
    where: { subjectId: id },
    orderBy: { startTime: "desc" },
  });

  let totalAttendance = 0;
  let totalPossible = 0;
  const studentPercentages: Array<{ name: string; rollNumber: string; percentage: number }> = [];

  for (const enrollment of enrollments) {
    const present = await prisma.attendance.count({
      where: { studentId: enrollment.studentId, sessionId: { in: sessions.map((s) => s.id) }, status: "PRESENT" },
    });
    totalAttendance += present;
    totalPossible += sessions.length;
    studentPercentages.push({
      name: enrollment.student.user.name,
      rollNumber: enrollment.student.rollNumber,
      percentage: sessions.length > 0 ? Math.round((present / sessions.length) * 100) : 0,
    });
  }

  const averagePercentage = totalPossible > 0 ? Math.round((totalAttendance / totalPossible) * 100) : 0;

  const thresholdSetting = await prisma.systemSetting.findUnique({ where: { key: "attendance_threshold" } });
  const threshold = parseInt(thresholdSetting?.value || "75");
  const belowThreshold = studentPercentages.filter((s) => s.percentage < threshold);

  return apiSuccess({
    subject: { name: subject.name, code: subject.code, department: subject.department.name, semester: subject.semester },
    stats: { totalStudents: enrollments.length, totalSessions: sessions.length, averagePercentage },
    studentPercentages: studentPercentages.sort((a, b) => a.percentage - b.percentage),
    belowThreshold,
    threshold,
  });
}, ["ADMIN", "FACULTY"]);
