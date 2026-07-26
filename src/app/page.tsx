import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-attendx-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="font-bold text-xl">AttendX</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Login
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium bg-attendx-600 text-white px-4 py-2 rounded-lg hover:bg-attendx-700 transition-colors"
            >
              View Demo
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
              Smart Attendance.
              <br />
              <span className="text-attendx-600">Better Insights.</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              An IoT-powered attendance management platform combining RFID,
              embedded systems and modern web technologies. Real-time tracking,
              analytics, and role-based access control.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href="/login"
                className="rounded-xl bg-attendx-600 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-attendx-700 transition-colors"
              >
                Get Started
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-8 py-3 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-zinc-200 dark:border-zinc-800 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center">How It Works</h2>
            <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: "01", title: "Tap RFID Card", desc: "Student taps RFID card on the ESP32-powered terminal." },
                { step: "02", title: "Secure Transmission", desc: "ESP32 sends the card UID to the backend over Wi-Fi via HTTPS." },
                { step: "03", title: "Real-time Processing", desc: "Backend validates, identifies, and records attendance instantly." },
                { step: "04", title: "Live Dashboard", desc: "Attendance appears on the web dashboard with analytics." },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-attendx-100 dark:bg-attendx-900 text-attendx-600 flex items-center justify-center font-bold mx-auto">
                    {item.step}
                  </div>
                  <h3 className="mt-4 font-semibold text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 dark:border-zinc-800 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center">Features</h2>
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "RFID Attendance", desc: "Tap-to-mark attendance using MFRC522 + ESP32" },
                { title: "Live Dashboard", desc: "Real-time attendance updates and monitoring" },
                { title: "Role-based Access", desc: "Admin, Faculty, and Student portals" },
                { title: "Analytics", desc: "Subject-wise, student-wise, and trend analysis" },
                { title: "Reports & Export", desc: "CSV export with configurable filters" },
                { title: "Device Management", desc: "Register, monitor, and manage ESP32 devices" },
                { title: "Session Control", desc: "Faculty-controlled attendance sessions" },
                { title: "Low Attendance Alerts", desc: "Configurable threshold-based alerts" },
                { title: "Audit Trail", desc: "Complete log of all attendance modifications" },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-attendx-300 dark:hover:border-attendx-700 transition-colors"
                >
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 dark:border-zinc-800 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center">Technology Stack</h2>
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { cat: "Frontend", items: "Next.js, TypeScript, React, Tailwind CSS, Recharts" },
                { cat: "Backend", items: "Next.js API Routes, TypeScript, Zod" },
                { cat: "Database", items: "PostgreSQL, Prisma ORM" },
                { cat: "Hardware", items: "ESP32, MFRC522, RFID Cards, LEDs, Buzzer" },
              ].map((tech) => (
                <div key={tech.cat} className="text-center p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <h3 className="font-semibold text-attendx-600">{tech.cat}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{tech.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 dark:border-zinc-800 py-24 bg-zinc-50 dark:bg-zinc-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center">Architecture</h2>
            <div className="mt-12 max-w-2xl mx-auto">
              <div className="space-y-0">
                {[
                  "RFID CARD",
                  "MFRC522",
                  "ESP32",
                  "Wi-Fi / HTTPS",
                  "REST API",
                  "Application Server",
                  "PostgreSQL",
                  "Web Dashboard",
                ].map((item, i) => (
                  <div key={item} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-attendx-600 text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 py-3 px-4 rounded-lg border border-zinc-200 dark:border-zinc-800 text-sm font-medium">
                      {item}
                    </div>
                    {i < 7 && (
                      <div className="hidden sm:flex flex-col items-center">
                        <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 dark:border-zinc-800 py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold">Project Purpose</h2>
            <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              AttendX is a portfolio project demonstrating full-stack development,
              embedded systems, IoT communication, and database design. It bridges
              hardware and software engineering into a single production-quality system.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-zinc-500">
          &copy; {new Date().getFullYear()} AttendX. Built for educational and portfolio purposes.
        </div>
      </footer>
    </div>
  );
}
