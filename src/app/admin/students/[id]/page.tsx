"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface StudentDetail {
  id: string;
  rollNumber: string;
  semester: number;
  year: number;
  user: { name: string; email: string; isActive: boolean };
  department: { id: string; name: string; code: string };
  rfidCards: Array<{ id: string; uid: string; isActive: boolean; issuedAt: string; revokedAt: string | null }>;
  enrollments: Array<{
    id: string;
    subject: { id: string; name: string; code: string; semester: number };
    academicYear: string;
  }>;
  attendances: Array<{
    id: string;
    status: string;
    markedAt: string;
    session: { id: string; startTime: string; status: string };
  }>;
}

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/students/${id}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setStudent(d.student); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6 text-zinc-500">Loading...</div>;
  if (!student) return <div className="p-6 text-red-500">Student not found.</div>;

  const presentCount = student.attendances.filter((a) => a.status === "PRESENT").length;
  const totalCount = student.attendances.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/students" className="text-sm text-attendx-600 hover:underline">&larr; Back</Link>
        <h1 className="text-2xl font-bold">{student.user.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold mb-4">Personal Information</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-zinc-500">Name:</span> {student.user.name}</div>
              <div><span className="text-zinc-500">Email:</span> {student.user.email}</div>
              <div><span className="text-zinc-500">Roll Number:</span> {student.rollNumber}</div>
              <div><span className="text-zinc-500">Department:</span> {student.department.name}</div>
              <div><span className="text-zinc-500">Year:</span> {student.year}</div>
              <div><span className="text-zinc-500">Semester:</span> {student.semester}</div>
              <div><span className="text-zinc-500">Status:</span> {student.user.isActive ? "Active" : "Inactive"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold mb-4">Enrolled Subjects</h2>
            {student.enrollments.length === 0 ? (
              <p className="text-sm text-zinc-500">No subjects enrolled.</p>
            ) : (
              <div className="space-y-2">
                {student.enrollments.map((e) => (
                  <div key={e.id} className="flex justify-between text-sm py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                    <span>{e.subject.name} ({e.subject.code})</span>
                    <span className="text-zinc-500">Sem {e.subject.semester} | {e.academicYear}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold mb-4">Attendance History</h2>
            {student.attendances.length === 0 ? (
              <p className="text-sm text-zinc-500">No attendance records.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {student.attendances.map((a) => (
                  <div key={a.id} className="flex justify-between text-sm py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                    <span>{new Date(a.markedAt).toLocaleDateString()} {new Date(a.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className={`font-medium ${a.status === "PRESENT" ? "text-green-600" : a.status === "LATE" ? "text-yellow-600" : "text-red-600"}`}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 text-center">
            <p className="text-4xl font-bold text-attendx-600">{percentage}%</p>
            <p className="text-sm text-zinc-500 mt-1">Overall Attendance</p>
            <p className="text-xs text-zinc-400 mt-2">{presentCount} Present / {totalCount} Total</p>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold mb-4">RFID Cards</h2>
            {student.rfidCards.length === 0 ? (
              <p className="text-sm text-zinc-500">No RFID card assigned.</p>
            ) : (
              student.rfidCards.map((c) => (
                <div key={c.id} className="text-sm py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                  <p><span className="text-zinc-500">UID:</span> {c.uid}</p>
                  <p><span className="text-zinc-500">Status:</span> {c.isActive ? "Active" : "Revoked"}</p>
                  {c.issuedAt && <p><span className="text-zinc-500">Issued:</span> {new Date(c.issuedAt).toLocaleDateString()}</p>}
                </div>
              ))
            )}
            <Link href={`/admin/rfid?studentId=${student.id}`} className="mt-3 inline-block text-sm text-attendx-600 hover:underline">
              Manage RFID
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
