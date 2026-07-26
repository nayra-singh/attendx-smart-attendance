"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  stats: {
    totalStudents: number;
    totalFaculty: number;
    totalSubjects: number;
    totalDevices: number;
    todaySessions: number;
    todayAttendance: number;
    activeSessions: number;
    threshold: number;
  };
  lowAttendanceStudents: Array<{ name: string; rollNumber: string; percentage: number }>;
  recentSessions: Array<{
    id: string;
    subject: { name: string };
    faculty: { user: { name: string } };
    _count: { attendances: number };
    startTime: string;
    status: string;
  }>;
  attendanceTrend: Array<{ date: string; count: number }>;
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/dashboard")
      .then((r) => r.json())
      .then((d) => { if (d.success) setData(d); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-zinc-500">Loading dashboard...</div>;
  if (!data) return <div className="p-6 text-red-500">Failed to load dashboard data.</div>;

  const { stats, lowAttendanceStudents, recentSessions, attendanceTrend } = data;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={stats.totalStudents} href="/admin/students" />
        <StatCard label="Total Faculty" value={stats.totalFaculty} href="/admin/faculty" />
        <StatCard label="Today&apos;s Sessions" value={stats.todaySessions} />
        <StatCard label="Attendance Today" value={stats.todayAttendance} />
        <StatCard label="Active Sessions" value={stats.activeSessions} />
        <StatCard label="Active Devices" value={stats.totalDevices} href="/admin/devices" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
          <h2 className="font-semibold mb-4">Attendance Trend (7 Days)</h2>
          <div className="flex items-end gap-2 h-32">
            {attendanceTrend.map((day) => {
              const max = Math.max(...attendanceTrend.map((d) => d.count), 1);
              const height = (day.count / max) * 100;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-zinc-500">{day.count}</span>
                  <div
                    className="w-full bg-attendx-500 rounded-t"
                    style={{ height: `${height}%`, minHeight: day.count > 0 ? "4px" : "0" }}
                  />
                  <span className="text-xs text-zinc-400">{day.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Attendance */}
        {lowAttendanceStudents.length > 0 && (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold mb-4">Students Below {stats.threshold}%</h2>
            <div className="space-y-2">
              {lowAttendanceStudents.map((s) => (
                <div key={s.rollNumber} className="flex justify-between text-sm">
                  <span>{s.name} ({s.rollNumber})</span>
                  <span className="text-red-500 font-medium">{s.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
        <h2 className="font-semibold mb-4">Recent Sessions</h2>
        <div className="space-y-3">
          {recentSessions.map((s) => (
            <div key={s.id} className="flex justify-between items-center text-sm">
              <div>
                <span className="font-medium">{s.subject.name}</span>
                <span className="text-zinc-500 ml-2">by {s.faculty?.user?.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-zinc-500">{s._count.attendances} marked</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  s.status === "ACTIVE" ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : "bg-zinc-100 text-zinc-600"
                }`}>
                  {s.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href?: string }) {
  const content = (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900 hover:border-attendx-300 transition-colors">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}
