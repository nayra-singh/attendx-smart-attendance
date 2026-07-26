"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface StudentAnalytics {
  student: { name: string; rollNumber: string; department: string };
  overall: { present: number; total: number; percentage: number };
  subjectWise: Array<{ subject: string; code: string; present: number; total: number; percentage: number }>;
}

export default function StudentDashboard() {
  const [data, setData] = useState<StudentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(async (userData) => {
        if (!userData.success) return;
        const student = userData.user;
        const studentRes = await fetch(`/api/analytics/student/${student.id}`);
        const studentData = await studentRes.json();
        if (studentData.success) setData(studentData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-zinc-500">Loading...</div>;
  if (!data) return <div className="p-6 text-zinc-500">Student analytics not available. Please contact admin.</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">My Dashboard</h1>
      <p className="text-zinc-500">Welcome, {data.student.name}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 text-center">
          <p className="text-4xl font-bold text-attendx-600">{data.overall.percentage}%</p>
          <p className="text-sm text-zinc-500 mt-1">Overall Attendance</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 text-center">
          <p className="text-4xl font-bold text-green-600">{data.overall.present}</p>
          <p className="text-sm text-zinc-500 mt-1">Present</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 text-center">
          <p className="text-4xl font-bold text-zinc-600">{data.overall.total}</p>
          <p className="text-sm text-zinc-500 mt-1">Total Sessions</p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
        <h2 className="font-semibold mb-4">Subject-wise Attendance</h2>
        {data.subjectWise.length === 0 ? (
          <p className="text-sm text-zinc-500">No attendance data yet.</p>
        ) : (
          <div className="space-y-4">
            {data.subjectWise.map((s) => (
              <div key={s.code}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{s.subject} ({s.code})</span>
                  <span className={s.percentage < 75 ? "text-red-500 font-medium" : "text-green-600"}>
                    {s.percentage}% ({s.present}/{s.total})
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      s.percentage < 75 ? "bg-red-500" : s.percentage < 85 ? "bg-yellow-500" : "bg-green-500"
                    }`}
                    style={{ width: `${s.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-center">
        <Link
          href="/student/attendance"
          className="inline-block px-6 py-3 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700"
        >
          View Full Attendance History
        </Link>
      </div>
    </div>
  );
}
