"use client";

import { useEffect, useState, useCallback } from "react";

interface LiveScan {
  id: string;
  student: { rollNumber: string; user: { name: string } };
  status: string;
  markedAt: string;
  source: string;
}

interface ActiveSession {
  id: string;
  subject: { name: string; code: string };
  device: { name: string; location: string | null };
  status: string;
  startTime: string;
  _count: { attendances: number };
}

export default function LiveAttendancePage() {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [scans, setScans] = useState<LiveScan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const sessRes = await fetch("/api/sessions?status=ACTIVE");
      const sessData = await sessRes.json();
      const activeSession = sessData.success ? sessData.sessions[0] : null;
      setSession(activeSession || null);

      if (activeSession) {
        const attRes = await fetch(`/api/attendance?sessionId=${activeSession.id}&limit=100`);
        const attData = await attRes.json();
        if (attData.success) setScans(attData.attendance);
      }
    } catch (e) {
      console.error("Live fetch error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      if (!isMounted) return;
      await fetchData();
    };
    
    loadData();
    
    // Poll every 5 seconds — simple and reliable for classroom scale
    const interval = setInterval(loadData, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <div className="p-6 text-zinc-500">Loading live attendance...</div>;

  if (!session) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold">Live Attendance</h1>
        <p className="mt-4 text-zinc-500">No active session. Start a session to see live attendance.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{session.subject.name}</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {session.device.name} {session.device.location ? `• ${session.device.location}` : ""}
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium text-green-600">LIVE</span>
          </div>
          <p className="text-3xl font-bold mt-1">{session._count.attendances}</p>
          <p className="text-xs text-zinc-500">Present</p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Time</th>
              <th className="text-left px-4 py-3 font-medium">Student</th>
              <th className="text-left px-4 py-3 font-medium">Roll</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {scans.map((s) => (
              <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                <td className="px-4 py-3 text-xs text-zinc-500">
                  {new Date(s.markedAt).toLocaleTimeString()}
                </td>
                <td className="px-4 py-3 font-medium">{s.student?.user?.name}</td>
                <td className="px-4 py-3 text-zinc-600">{s.student?.rollNumber}</td>
                <td className="px-4 py-3">
                  <span className="text-green-600 font-medium">{s.status}</span>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-500">{s.source}</td>
              </tr>
            ))}
            {scans.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  Waiting for students to tap their RFID cards...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
