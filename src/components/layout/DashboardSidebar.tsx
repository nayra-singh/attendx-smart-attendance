"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: "H" },
  { label: "Students", href: "/admin/students", icon: "S" },
  { label: "Faculty", href: "/admin/faculty", icon: "F" },
  { label: "Departments", href: "/admin/departments", icon: "D" },
  { label: "Subjects", href: "/admin/subjects", icon: "B" },
  { label: "Sessions", href: "/admin/sessions", icon: "C" },
  { label: "Attendance", href: "/admin/attendance", icon: "A" },
  { label: "RFID Cards", href: "/admin/rfid", icon: "R" },
  { label: "Devices", href: "/admin/devices", icon: "E" },
  { label: "Reports", href: "/admin/reports", icon: "P" },
];

const facultyNav: NavItem[] = [
  { label: "Dashboard", href: "/faculty", icon: "H" },
  { label: "Sessions", href: "/faculty/sessions", icon: "C" },
  { label: "Live Attendance", href: "/faculty/live", icon: "L" },
  { label: "Attendance", href: "/faculty/attendance", icon: "A" },
  { label: "Reports", href: "/faculty/reports", icon: "P" },
];

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student", icon: "H" },
  { label: "My Attendance", href: "/student/attendance", icon: "A" },
];

export function DashboardSidebar({ role }: { role: string }) {
  const pathname = usePathname();

  const navItems = role === "ADMIN" ? adminNav : role === "FACULTY" ? facultyNav : studentNav;

  return (
    <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="w-8 h-8 rounded-lg bg-attendx-600 flex items-center justify-center">
          <span className="text-white font-bold text-sm">A</span>
        </div>
        <span className="font-bold text-lg">AttendX</span>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-attendx-50 dark:bg-attendx-950 text-attendx-700 dark:text-attendx-300"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <span className="w-6 h-6 rounded bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
        <Link
          href="/login"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          Logout
        </Link>
      </div>
    </aside>
  );
}
