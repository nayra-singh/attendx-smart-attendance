"use client";

import { useEffect, useState } from "react";

interface Subject {
  id: string;
  name: string;
  code: string;
  semester: number;
  department: { name: string; code: string };
  _count: { enrollments: number; sessions: number };
}

interface Department {
  id: string;
  name: string;
  code: string;
}

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [semester, setSemester] = useState("1");

  function loadData() {
    Promise.all([
      fetch("/api/subjects").then((r) => r.json()),
      fetch("/api/departments").then((r) => r.json()),
    ]).then(([subjRes, deptRes]) => {
      if (subjRes.success) setSubjects(subjRes.subjects);
      if (deptRes.success) setDepartments(deptRes.departments);
    }).catch(console.error).finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, code, departmentId, semester: parseInt(semester) }),
    });
    const data = await res.json();
    if (data.success) {
      setName("");
      setCode("");
      loadData();
    } else {
      alert(data.message || "Failed to create subject");
    }
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Subjects</h1>

      <form onSubmit={handleCreate} className="flex flex-wrap gap-3 max-w-2xl">
        <input type="text" placeholder="Subject Name" value={name} onChange={(e) => setName(e.target.value)} required
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        <input type="text" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} required
          className="w-24 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm" />
        <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required
          className="px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm">
          <option value="">Department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select value={semester} onChange={(e) => setSemester(e.target.value)}
          className="px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm">
          {[1,2,3,4,5,6,7,8].map((s) => (
            <option key={s} value={s}>Sem {s}</option>
          ))}
        </select>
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
                <th className="text-left px-4 py-3 font-medium">Department</th>
                <th className="text-left px-4 py-3 font-medium">Semester</th>
                <th className="text-left px-4 py-3 font-medium">Enrollments</th>
                <th className="text-left px-4 py-3 font-medium">Sessions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {subjects.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{s.code}</td>
                  <td className="px-4 py-3">{s.department.name}</td>
                  <td className="px-4 py-3">{s.semester}</td>
                  <td className="px-4 py-3">{s._count.enrollments}</td>
                  <td className="px-4 py-3">{s._count.sessions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
