"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface SessionData {
  id: string;
  subject: { name: string; code: string };
  device: { name: string; location: string | null };
  status: string;
  startTime: string;
  _count: { attendances: number };
}

export default function FacultyDashboard() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  function loadSessions() {
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((d) => { if (d.success) setSessions(d.sessions); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadSessions(); }, []);

  const activeSession = sessions.find((s) => s.status === "ACTIVE");
  const recentSessions = sessions.filter((s) => s.status !== "ACTIVE").slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Faculty Dashboard</h1>

      {activeSession && (
        <div className="rounded-xl border-2 border-green-400 dark:border-green-600 p-6 bg-green-50 dark:bg-green-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">ACTIVE SESSION</p>
              <h2 className="text-xl font-bold mt-1">{activeSession.subject.name}</h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                {activeSession.device.name} {activeSession.device.location ? `• ${activeSession.device.location}` : ""}
              </p>
              <p className="text-sm text-zinc-500 mt-1">
                Started: {new Date(activeSession.startTime).toLocaleTimeString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-green-600">{activeSession._count.attendances}</p>
              <p className="text-sm text-zinc-500">Marked</p>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <Link
              href="/faculty/live"
              className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700"
            >
              View Live
            </Link>
            <Link
              href="/faculty/sessions"
              className="px-4 py-2 rounded-lg border border-green-300 dark:border-green-700 text-sm font-medium hover:bg-green-50 dark:hover:bg-green-900/50"
            >
              Manage Sessions
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
          <h2 className="font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/faculty/sessions"
              className="block px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-attendx-300 text-sm font-medium"
            >
              {activeSession ? "Switch Subject / New Session" : "Start New Session"}
            </Link>
            <Link
              href="/faculty/attendance"
              className="block px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-attendx-300 text-sm font-medium"
            >
              View Attendance History
            </Link>
            <Link
              href="/faculty/reports"
              className="block px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-attendx-300 text-sm font-medium"
            >
              Generate Reports
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
          <h2 className="font-semibold mb-4">Recent Sessions</h2>
          {recentSessions.length === 0 ? (
            <p className="text-sm text-zinc-500">No recent sessions.</p>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex justify-between text-sm py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                  <div>
                    <span className="font-medium">{s.subject.name}</span>
                    <span className="text-zinc-500 ml-2">{new Date(s.startTime).toLocaleDateString()}</span>
                  </div>
                  <span className="text-zinc-500">{s._count.attendances} marked</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
