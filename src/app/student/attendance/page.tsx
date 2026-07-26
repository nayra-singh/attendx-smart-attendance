"use client";

import { useEffect, useState } from "react";

interface AttendanceRecord {
  id: string;
  status: string;
  markedAt: string;
  session: { subject: { name: string; code: string }; startTime: string };
}

export default function StudentAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/attendance?limit=200")
      .then((r) => r.json())
      .then((d) => { if (d.success) setRecords(d.attendance); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">My Attendance</h1>

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : records.length === 0 ? (
        <p className="text-zinc-500">No attendance records found.</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-left px-4 py-3 font-medium">Subject</th>
                <th className="text-left px-4 py-3 font-medium">Session</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="px-4 py-3 text-zinc-600">{new Date(r.markedAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium">{r.session?.subject?.name || "—"}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {r.session?.startTime ? new Date(r.session.startTime).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      r.status === "PRESENT" ? "bg-green-100 text-green-700" :
                      r.status === "LATE" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                    }`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
