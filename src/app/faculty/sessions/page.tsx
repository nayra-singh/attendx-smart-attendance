"use client";

import { useEffect, useState } from "react";

interface Subject {
  id: string;
  name: string;
  code: string;
  semester: number;
}

interface Device {
  id: string;
  name: string;
  deviceIdentifier: string;
  location: string | null;
  isActive: boolean;
}

interface Session {
  id: string;
  subject: { name: string; code: string };
  device: { name: string; location: string | null };
  status: string;
  startTime: string;
  endTime: string | null;
  _count: { attendances: number };
}

export default function FacultySessionsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDevice, setSelectedDevice] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  function loadData() {
    Promise.all([
      fetch("/api/subjects").then((r) => r.json()),
      fetch("/api/devices").then((r) => r.json()),
      fetch("/api/sessions").then((r) => r.json()),
    ]).then(([subjRes, devRes, sessRes]) => {
      if (subjRes.success) setSubjects(subjRes.subjects);
      if (devRes.success) setDevices(devRes.devices);
      if (sessRes.success) setSessions(sessRes.sessions);
    }).catch(console.error).finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  async function handleStartSession(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId: selectedSubject, deviceId: selectedDevice }),
    });
    const data = await res.json();
    if (data.success) {
      setMessage(`Session started for ${data.session.subject.name}`);
      loadData();
    } else {
      setMessage(data.message || "Failed to start session");
    }
  }

  async function handleStopSession(sessionId: string) {
    const res = await fetch(`/api/sessions/${sessionId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stop" }),
    });
    const data = await res.json();
    if (data.success) {
      setMessage("Session stopped.");
      loadData();
    }
  }

  const activeSession = sessions.find((s) => s.status === "ACTIVE");

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Sessions</h1>

      {message && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm">
          {message}
        </div>
      )}

      {activeSession ? (
        <div className="rounded-xl border-2 border-green-400 p-6 bg-green-50 dark:bg-green-900/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">LIVE SESSION</p>
              <h2 className="text-xl font-bold mt-1">{activeSession.subject.name}</h2>
              <p className="text-sm text-zinc-600">{activeSession.device.name}</p>
              <p className="text-sm text-zinc-500">Started: {new Date(activeSession.startTime).toLocaleTimeString()}</p>
              <p className="text-lg font-bold mt-2 text-green-600">{activeSession._count.attendances} marked</p>
            </div>
            <button
              onClick={() => handleStopSession(activeSession.id)}
              className="px-6 py-3 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700"
            >
              STOP SESSION
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleStartSession} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 space-y-4 max-w-lg">
          <h2 className="font-semibold">Start New Session</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            >
              <option value="">Select subject...</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Device</label>
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            >
              <option value="">Select device...</option>
              {devices.filter((d) => d.isActive).map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.deviceIdentifier})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="px-6 py-3 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">
            START ATTENDANCE
          </button>
        </form>
      )}

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Subject</th>
              <th className="text-left px-4 py-3 font-medium">Device</th>
              <th className="text-left px-4 py-3 font-medium">Date</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {sessions.map((s) => (
              <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                <td className="px-4 py-3 font-medium">{s.subject.name}</td>
                <td className="px-4 py-3 text-zinc-600">{s.device.name}</td>
                <td className="px-4 py-3 text-xs text-zinc-500">{new Date(s.startTime).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    s.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-600"
                  }`}>{s.status}</span>
                </td>
                <td className="px-4 py-3">{s._count.attendances}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
