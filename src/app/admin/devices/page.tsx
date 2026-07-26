"use client";

import { useEffect, useState } from "react";

interface Device {
  id: string;
  name: string;
  deviceIdentifier: string;
  location: string | null;
  isActive: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  _count: { sessions: number };
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [location, setLocation] = useState("");
  const [newKey, setNewKey] = useState("");

  function loadDevices() {
    fetch("/api/devices")
      .then((r) => r.json())
      .then((d) => { if (d.success) setDevices(d.devices); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadDevices(); }, []);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, deviceIdentifier: deviceId, location }),
    });
    const data = await res.json();
    if (data.success) {
      setNewKey(data.apiKey);
      setName("");
      setDeviceId("");
      setLocation("");
      loadDevices();
    } else {
      alert(data.message || "Failed to register device");
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Devices</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700"
        >
          {showForm ? "Cancel" : "Register Device"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleRegister} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 space-y-4 max-w-lg">
          <h2 className="font-semibold">Register New Device</h2>
          <input type="text" placeholder="Device Name" value={name} onChange={(e) => setName(e.target.value)} required
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
          <input type="text" placeholder="Device Identifier (e.g. ATTEND-003)" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} required
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
          <input type="text" placeholder="Location (optional)" value={location} onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700">
            Register
          </button>
          {newKey && (
            <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Save this API key — it will not be shown again:</p>
              <p className="text-xs font-mono mt-1 break-all">{newKey}</p>
            </div>
          )}
        </form>
      )}

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Device ID</th>
                <th className="text-left px-4 py-3 font-medium">Location</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Last Seen</th>
                <th className="text-left px-4 py-3 font-medium">Sessions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {devices.map((d) => (
                <tr key={d.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="px-4 py-3 font-medium">{d.name}</td>
                  <td className="px-4 py-3 text-zinc-600 font-mono text-xs">{d.deviceIdentifier}</td>
                  <td className="px-4 py-3 text-zinc-600">{d.location || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${d.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {d.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString() : "Never"}
                  </td>
                  <td className="px-4 py-3">{d._count.sessions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
