"use client";

import { useEffect, useState } from "react";

interface Department {
  id: string;
  name: string;
  code: string;
  _count: { students: number; faculties: number; subjects: number };
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  function loadDepartments() {
    fetch("/api/departments")
      .then((r) => r.json())
      .then((d) => { if (d.success) setDepartments(d.departments); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadDepartments(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/departments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, code }),
    });
    const data = await res.json();
    if (data.success) {
      setName("");
      setCode("");
      loadDepartments();
    } else {
      alert(data.message || "Failed to create department");
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Departments</h1>

      <form onSubmit={handleCreate} className="flex gap-3 max-w-lg">
        <input type="text" placeholder="Department Name" value={name} onChange={(e) => setName(e.target.value)} required
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        <input type="text" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} required
          className="w-24 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700">
          Add
        </button>
      </form>

      {loading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Code</th>
                <th className="text-left px-4 py-3 font-medium">Students</th>
                <th className="text-left px-4 py-3 font-medium">Faculty</th>
                <th className="text-left px-4 py-3 font-medium">Subjects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {departments.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-medium">{d.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{d.code}</td>
                  <td className="px-4 py-3">{d._count.students}</td>
                  <td className="px-4 py-3">{d._count.faculties}</td>
                  <td className="px-4 py-3">{d._count.subjects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
