"use client";

export default function FacultyReportsPage() {
  function downloadCSV() {
    const params = new URLSearchParams();
    params.set("format", "csv");
    params.set("limit", "5000");
    window.open(`/api/reports/attendance?${params}`, "_blank");
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <div className="max-w-sm">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
          <h2 className="font-semibold">Export Attendance Report</h2>
          <p className="text-sm text-zinc-500 mt-1">Download all attendance records as CSV.</p>
          <button
            onClick={downloadCSV}
            className="mt-3 px-4 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700"
          >
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
}
