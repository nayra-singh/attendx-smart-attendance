"use client";

import { useEffect, useState } from "react";

export function DashboardHeader({ user }: { user: { name: string; email: string; role: string } }) {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    const stored = localStorage.getItem("attendx-theme");
    return stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  useEffect(() => {
    // Apply class based on initial state
    if (darkMode) {
      document.documentElement.classList.add("dark");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("attendx-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  return (
    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between px-6">
      <div>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {user.role === "ADMIN" ? "Admin" : user.role === "FACULTY" ? "Faculty" : "Student"} Dashboard
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Toggle theme"
        >
          {darkMode ? "Light" : "Dark"}
        </button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-attendx-100 dark:bg-attendx-900 flex items-center justify-center text-sm font-bold text-attendx-600">
            {user.name.charAt(0)}
          </div>
          <div className="text-sm">
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">{user.role.toLowerCase()}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
