"use client";

import { useEffect, useState } from "react";

interface Session {
  id: string;
  subject: { name: string; code: string };
  faculty: { user: { name: string } };
  device: { name: string; location: string | null };
  status: string;
  startTime: string;
  endTime: string | null;
  _count: { attendances: number };
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter) params.set("status", filter);
    fetch(`/api/sessions?${params}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setSessions(d.sessions); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sessions</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
        >
          <option value="">All</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Subject</th>
                <th className="text-left px-4 py-3 font-medium">Faculty</th>
                <th className="text-left px-4 py-3 font-medium">Device</th>
                <th className="text-left px-4 py-3 font-medium">Start</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="px-4 py-3 font-medium">{s.subject.name}</td>
                  <td className="px-4 py-3">{s.faculty?.user?.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{s.device.name}</td>
                  <td className="px-4 py-3 text-zinc-500 text-xs">
                    {new Date(s.startTime).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      s.status === "ACTIVE" ? "bg-green-100 text-green-700" :
                      s.status === "COMPLETED" ? "bg-blue-100 text-blue-700" : "bg-zinc-100 text-zinc-600"
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{s._count.attendances}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
