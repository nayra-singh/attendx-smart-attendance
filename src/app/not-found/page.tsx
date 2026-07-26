import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-attendx-600">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page Not Found</h2>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="inline-block mt-6 px-6 py-2 rounded-lg bg-attendx-600 text-white text-sm font-medium hover:bg-attendx-700 transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
