import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiSuccess } from "@/lib/utils";

export const GET = withAuth(async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalStudents,
    totalFaculty,
    totalSubjects,
    totalDevices,
    todaySessions,
    todayAttendance,
    activeSessions,
    thresholdSetting,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.faculty.count(),
    prisma.subject.count(),
    prisma.device.count({ where: { isActive: true } }),
    prisma.classSession.count({
      where: { startTime: { gte: today, lt: tomorrow } },
    }),
    prisma.attendance.count({
      where: { markedAt: { gte: today, lt: tomorrow } },
    }),
    prisma.classSession.count({ where: { status: "ACTIVE" } }),
    prisma.systemSetting.findUnique({ where: { key: "attendance_threshold" } }),
  ]);

  const threshold = parseInt(thresholdSetting?.value || "75");

  // Low attendance students
  const enrollments = await prisma.enrollment.groupBy({
    by: ["studentId"],
    _count: { id: true },
  });

  const lowAttendanceStudents: Array<{ studentId: string; name: string; rollNumber: string; percentage: number }> = [];
  for (const enrollment of enrollments) {
    if (enrollment._count.id === 0) continue;
    const totalSessions = enrollment._count.id;
    const presentCount = await prisma.attendance.count({
      where: {
        studentId: enrollment.studentId,
        status: "PRESENT",
        session: { subjectId: { not: undefined } },
      },
    });
    const percentage = Math.round((presentCount / totalSessions) * 100);

    if (percentage < threshold) {
      const student = await prisma.student.findUnique({
        where: { id: enrollment.studentId },
        include: { user: { select: { name: true } } },
      });
      if (student) {
        lowAttendanceStudents.push({
          studentId: enrollment.studentId,
          name: student.user.name,
          rollNumber: student.rollNumber,
          percentage,
        });
      }
    }
  }

  // Recent sessions
  const recentSessions = await prisma.classSession.findMany({
    take: 5,
    orderBy: { startTime: "desc" },
    include: {
      subject: { select: { name: true } },
      faculty: { include: { user: { select: { name: true } } } },
      _count: { select: { attendances: true } },
    },
  });

  // Attendance by day (last 7 days)
  const last7Days: Array<{ date: string; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    const count = await prisma.attendance.count({
      where: { markedAt: { gte: day, lt: nextDay } },
    });
    last7Days.push({ date: day.toISOString().split("T")[0], count });
  }

  return apiSuccess({
    stats: {
      totalStudents,
      totalFaculty,
      totalSubjects,
      totalDevices,
      todaySessions,
      todayAttendance,
      activeSessions,
      threshold,
    },
    lowAttendanceStudents: lowAttendanceStudents.slice(0, 10),
    recentSessions,
    attendanceTrend: last7Days,
  });
}, ["ADMIN"]);
