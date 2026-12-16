"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const adminNavItems = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/all-posts", label: "All Post", icon: "🎯" },
  { href: "/dashboard/pending-posts", label: "Pending Post", icon: "⏳" },
  { href: "/dashboard/users", label: "User Details", icon: "👥" },
  { href: "/dashboard/post-reports", label: "Post Report", icon: "🚩" },
  { href: "/dashboard/activity-log", label: "Active Log", icon: "📝" },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isActive = (href) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f5f8f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Bar with Sidebar Show / Hide Option */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-gray-200/90 px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition"
            >
              <span>{sidebarOpen ? "◀" : "▶"}</span>
              <span>{sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}</span>
            </button>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Admin Control Panel
              </span>
              <p className="text-[11px] text-gray-400 hidden sm:block">
                MediCare Bangladesh Moderation & Analytics
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-500 font-medium">
            {adminNavItems.find((item) => isActive(item.href))?.label ||
              "Dashboard"}
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {sidebarOpen && (
            <aside className="w-full md:w-64 shrink-0 bg-white border border-gray-200/90 rounded-2xl p-3.5 shadow-2xs md:sticky md:top-20 transition-all">
              <div className="flex items-center justify-between px-2.5 py-2 mb-2 border-b border-gray-100">
                <h2 className="text-sm font-bold text-gray-900 tracking-wide">
                  Admin Menu
                </h2>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  title="Hide Sidebar"
                  className="text-xs text-gray-400 hover:text-gray-700 px-1.5 py-0.5 rounded hover:bg-gray-100 transition"
                >
                  ✕
                </button>
              </div>

              <nav className="flex flex-col space-y-1">
                {adminNavItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                        active
                          ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                          : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-800"
                      }`}
                    >
                      <span className="text-base leading-none">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>
          )}

          {/* Fixed-Height / Scrollable Main Panel */}
          <main className="flex-1 w-full min-w-0 bg-white border border-gray-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs min-h-[540px] max-h-[calc(100vh-10.5rem)] overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
