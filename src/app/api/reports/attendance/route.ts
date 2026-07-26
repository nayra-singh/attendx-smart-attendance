import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  const subjectId = searchParams.get("subjectId");
  const departmentId = searchParams.get("departmentId");
  const semester = searchParams.get("semester");
  const status = searchParams.get("status");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const format = searchParams.get("format") || "json";

  const where: Record<string, unknown> = {};
  if (studentId) where.studentId = studentId;
  if (status) where.status = status;
  if (from || to) {
    where.markedAt = {};
    if (from) (where.markedAt as Record<string, unknown>).gte = new Date(from);
    if (to) (where.markedAt as Record<string, unknown>).lte = new Date(to);
  }

  if (subjectId) {
    const sessions = await prisma.classSession.findMany({ where: { subjectId }, select: { id: true } });
    where.sessionId = { in: sessions.map((s) => s.id) };
  }

  if (departmentId || semester) {
    const studentWhere: Record<string, unknown> = {};
    if (departmentId) studentWhere.departmentId = departmentId;
    if (semester) studentWhere.semester = parseInt(semester);
    const students = await prisma.student.findMany({ where: studentWhere, select: { id: true } });
    where.studentId = { in: students.map((s) => s.id) };
  }

  const records = await prisma.attendance.findMany({
    where,
    include: {
      student: { include: { user: { select: { name: true } }, department: { select: { name: true } } } },
      session: { include: { subject: { select: { name: true, code: true } }, faculty: { include: { user: { select: { name: true } } } } } },
    },
    orderBy: { markedAt: "desc" },
  });

  if (format === "csv") {
    const header = "Date,Time,Student Name,Roll Number,Department,Subject,Faculty,Status";
    const rows = records.map((r) => {
      const date = r.markedAt.toISOString().split("T")[0];
      const time = r.markedAt.toISOString().split("T")[1]?.split(".")[0] || "";
      const name = r.student?.user?.name || "";
      const roll = r.student?.rollNumber || "";
      const dept = r.student?.department?.name || "";
      const subj = r.session?.subject?.name || "";
      const faculty = r.session?.faculty?.user?.name || "";
      const line = [date, time, name, roll, dept, subj, faculty, r.status].join(",");
      // Escape CSV
      return line.replace(/"/g, '""');
    });

    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="attendance-report-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  }

  return NextResponse.json({ success: true, records });
}, ["ADMIN", "FACULTY"]);
