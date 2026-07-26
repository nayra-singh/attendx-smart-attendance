"use client";

import { useEffect, useState } from "react";

interface FacultyMember {
  id: string;
  employeeId: string;
  user: { name: string; email: string; isActive: boolean };
  department: { name: string; code: string };
}

export default function FacultyPage() {
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/faculty")
      .then((r) => r.json())
      .then((d) => { if (d.success) setFaculty(d.faculty); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Faculty</h1>
      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium">Employee ID</th>
                <th className="text-left px-4 py-3 font-medium">Department</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {faculty.map((f) => (
                <tr key={f.id}>
                  <td className="px-4 py-3 font-medium">{f.user.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{f.user.email}</td>
                  <td className="px-4 py-3 text-zinc-600">{f.employeeId}</td>
                  <td className="px-4 py-3">{f.department.name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${f.user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {f.user.isActive ? "Active" : "Inactive"}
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
