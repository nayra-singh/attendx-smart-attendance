"use client";

import { useEffect, useState } from "react";

interface RFIDCard {
  id: string;
  uid: string;
  isActive: boolean;
  issuedAt: string | null;
  revokedAt: string | null;
  student: { user: { name: string } } | null;
}

export default function RFIDPage() {
  const [cards, setCards] = useState<RFIDCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [uid, setUid] = useState("");
  const [studentId, setStudentId] = useState("");
  const [students, setStudents] = useState<Array<{ id: string; rollNumber: string; user: { name: string } }>>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/rfid")
      .then((r) => r.json())
      .then((d) => { if (d.success) setCards(d.cards); })
      .catch(console.error)
      .finally(() => setLoading(false));

    fetch("/api/students?limit=200")
      .then((r) => r.json())
      .then((d) => { if (d.success) setStudents(d.students); })
      .catch(console.error);
  }, []);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/rfid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: uid.toUpperCase(), studentId }),
    });
    const data = await res.json();
    if (data.success) {
      setMessage(`Card ${uid.toUpperCase()} assigned successfully.`);
      setUid("");
      const updated = await fetch("/api/rfid").then((r) => r.json());
      if (updated.success) setCards(updated.cards);
    } else {
      setMessage(data.message || "Failed to register card");
    }
  }

  async function handleRevoke(cardId: string) {
    const res = await fetch(`/api/rfid/${cardId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke" }),
    });
    const data = await res.json();
    if (data.success) {
      const updated = await fetch("/api/rfid").then((r) => r.json());
      if (updated.success) setCards(updated.cards);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">RFID Cards</h1>

      <form onSubmit={handleRegister} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 space-y-4 max-w-lg">
        <h2 className="font-semibold">Assign RFID Card</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Student</label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
          >
            <option value="">Select student...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.user.name} ({s.rollNumber})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">RFID UID</label>
          <input
            type="text"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            placeholder="Scan card or enter UID"
            required
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700">
          Assign Card
        </button>
        {message && <p className="text-sm text-zinc-600">{message}</p>}
      </form>

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">UID</th>
                <th className="text-left px-4 py-3 font-medium">Student</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Issued</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {cards.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="px-4 py-3 font-mono text-xs">{c.uid}</td>
                  <td className="px-4 py-3">{c.student?.user?.name || "Unassigned"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${c.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {c.isActive ? "Active" : "Revoked"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {c.issuedAt ? new Date(c.issuedAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {c.isActive && (
                      <button onClick={() => handleRevoke(c.id)} className="text-xs text-red-600 hover:underline">
                        Revoke
                      </button>
                    )}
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
