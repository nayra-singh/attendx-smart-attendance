import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-red-500">403</h1>
        <h2 className="mt-4 text-xl font-semibold">Access Denied</h2>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          You do not have permission to access this page.
        </p>
        <Link
          href="/dashboard"
          className="inline-block mt-6 px-6 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700 transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
