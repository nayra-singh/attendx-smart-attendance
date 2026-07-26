"use client";

import Link from "next/link";

export default function ReportsPage() {

  function downloadCSV() {
    const params = new URLSearchParams();
    params.set("format", "csv");
    params.set("limit", "5000");
    window.open(`/api/reports/attendance?${params}`, "_blank");
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Reports</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/admin/attendance" className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 hover:border-attendx-300 transition-colors">
          <h2 className="font-semibold">Attendance Records</h2>
          <p className="text-sm text-zinc-500 mt-1">View all attendance records</p>
        </Link>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
          <h2 className="font-semibold">Export CSV</h2>
          <p className="text-sm text-zinc-500 mt-1">Download attendance report as CSV</p>
          <button
            onClick={downloadCSV}
            className="mt-3 px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700"
          >
            Download CSV
          </button>
        </div>

        <Link href="/admin/students" className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900 hover:border-attendx-300 transition-colors">
          <h2 className="font-semibold">Student Reports</h2>
          <p className="text-sm text-zinc-500 mt-1">View student-wise analytics</p>
        </Link>
      </div>
    </div>
  );
}
