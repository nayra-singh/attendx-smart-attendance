"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Student {
  id: string;
  rollNumber: string;
  semester: number;
  year: number;
  user: { name: string; email: string; isActive: boolean };
  department: { name: string; code: string };
  rfidCards: { uid: string }[];
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("limit", "200");
    fetch(`/api/students?${params}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setStudents(d.students); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Students</h1>
        <Link
          href="/admin/students/new"
          className="px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700"
        >
          Add Student
        </Link>
      </div>

      <input
        type="text"
        placeholder="Search by name or roll number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
      />

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Roll Number</th>
                <th className="text-left px-4 py-3 font-medium">Department</th>
                <th className="text-left px-4 py-3 font-medium">Semester</th>
                <th className="text-left px-4 py-3 font-medium">RFID</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/students/${s.id}`} className="font-medium text-attendx-600 hover:underline">
                      {s.user.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{s.rollNumber}</td>
                  <td className="px-4 py-3">{s.department.name}</td>
                  <td className="px-4 py-3">Sem {s.semester}</td>
                  <td className="px-4 py-3">
                    {s.rfidCards.length > 0 ? (
                      <span className="text-green-600 text-xs font-medium">Assigned</span>
                    ) : (
                      <span className="text-zinc-400 text-xs">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {s.user.isActive ? "Active" : "Inactive"}
                    </span>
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
