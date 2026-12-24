"use client";

import { useAuth } from "@/context/AuthContext";
import baseurl from "@/lib/axios";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import logo from "../../assest/logo.png";
import Image from "next/image";

const primaryLinks = [
  { href: "/", label: "হোম" },
  { href: "/prescriptions", label: "আমার মেডিসিন", private: true },
  { href: "/create-post", label: "অভিজ্ঞতা শেয়ার", private: true },
  { href: "/messages", label: "মেসেজ" },
];

const guideLinks = [
  { href: "/todo-in-pregnancy", label: "গর্ভাবস্থা-করনীয়" },
  { href: "/test-guidelines", label: "টেস্ট গাইড" },
];

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "";
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(dateStr)) / 1000),
  );
  if (diffSec < 60) return "এইমাত্র";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} মি. আগে`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ঘণ্টা আগে`;
  return new Date(dateStr).toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
  });
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, loading: isPending, logout } = useAuth();

  const isAdmin = !isPending && user?.role?.toLowerCase() === "admin";
  const visiblePrimaryLinks = primaryLinks.filter(
    (link) => !link.private || user,
  );

  // Dropdown states
  const [guideOpen, setGuideOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const guideRef = useRef(null);

  // Notification state
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);
  const notifRef = useRef(null);

  const fetchNotifications = useCallback(
    async (showSpinner = false) => {
      if (!user) return;
      if (showSpinner) setNotifLoading(true);
      try {
        const res = await baseurl.get("/api/notifications");
        setNotifications(
          Array.isArray(res.data?.notifications) ? res.data.notifications : [],
        );
        setUnreadCount(Number(res.data?.unreadCount) || 0);
      } catch {
        // silent polling fail
      } finally {
        if (showSpinner) setNotifLoading(false);
      }
    },
    [user],
  );

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setNotifOpen(false);
      return;
    }

    fetchNotifications(true);

    const interval = setInterval(() => {
      fetchNotifications(false);
    }, 45000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchNotifications(false);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user, isPending, fetchNotifications]);

  // Outside click for notification & guide dropdowns
  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (guideRef.current && !guideRef.current.contains(e.target)) {
        setGuideOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleMarkAllRead = async () => {
    if (markingRead || unreadCount === 0) return;
    setMarkingRead(true);
    try {
      await baseurl.patch("/api/notifications/read-all");
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Mark all read failed:", err);
    } finally {
      setMarkingRead(false);
    }
  };

  const handleNotificationClick = (item) => {
    setNotifOpen(false);
    if (item?.link) {
      router.push(item.link);
    }
  };

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  const isGuideActive = guideLinks.some((g) => isActive(g.href));

  const linkClass = (href) =>
    `whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-medium transition ${
      isActive(href)
        ? "bg-emerald-600 text-white shadow-sm"
        : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
    }`;

  const authBtnClass = (href) =>
    `whitespace-nowrap px-3.5 py-2 rounded-lg text-sm font-medium border transition ${
      isActive(href)
        ? "bg-emerald-600 text-white border-emerald-600"
        : "text-emerald-600 border-emerald-600 hover:bg-emerald-50"
    }`;

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: "warning",
      title: "আপনি কি লগআউট করতে চান?",
      text: "লগআউট করলে এই ডিভাইস থেকে আপনার সেশন শেষ হয়ে যাবে।",
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, লগআউট",
      cancelButtonText: "না",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await logout();
      await Swal.fire({
        icon: "success",
        title: "লগআউট সফল!",
        text: "আপনি সফলভাবে লগআউট করেছেন।",
        timer: 1500,
        showConfirmButton: false,
      });
      router.replace("/auth/login");
      router.refresh();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "লগআউট ব্যর্থ হয়েছে",
        text:
          err?.response?.data?.message ||
          err?.message ||
          "কোথাও কোনো সমস্যা হয়েছে।",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="h-1 bg-gradient-to-r from-emerald-600 via-emerald-400 to-blue-400" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* লোগো */}
          <Link href="/" className="shrink-0 flex items-center gap-2.5">
            <Image
              src={logo}
              alt="MediCare Bangladesh"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
              priority
            />
            <span className="whitespace-nowrap text-base lg:text-lg font-bold tracking-tight text-emerald-700">
              MediCare BD
            </span>
          </Link>

          {/* ডেস্কটপ নেভ লিংক + গাইড ড্রপডাউন */}
          <div className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-50/80 px-1.5 py-1">
            {visiblePrimaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}

            {/* গাইড ড্রপডাউন */}
            <div className="relative" ref={guideRef}>
              <button
                type="button"
                onClick={() => setGuideOpen((prev) => !prev)}
                className={`whitespace-nowrap flex items-center gap-1 px-3.5 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                  isGuideActive || guideOpen
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                <span>গাইড</span>
                <svg
                  className={`h-4 w-4 transition-transform ${
                    guideOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {guideOpen && (
                <div className="absolute left-0 mt-2 w-52 rounded-xl border border-emerald-100 bg-white py-1.5 shadow-lg z-50">
                  {guideLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setGuideOpen(false)}
                      className={`block px-4 py-2 text-sm transition ${
                        isActive(item.href)
                          ? "bg-emerald-50 font-semibold text-emerald-700"
                          : "text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-700"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {isAdmin && (
              <Link
                href="/dashboard"
                aria-current={isActive("/dashboard") ? "page" : undefined}
                className={linkClass("/dashboard")}
              >
                ড্যাশবোর্ড
              </Link>
            )}
          </div>

          {/* ডানপাশ: নোটিফিকেশন + প্রোফাইল/লগআউট + মোবাইল মেনু বাটন */}
          <div className="shrink-0 flex items-center gap-2.5">
            {isPending ? (
              <div className="w-24 h-9 rounded-lg bg-gray-100 animate-pulse" />
            ) : user ? (
              <>
                {/* Notification Bell & Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !notifOpen;
                      setNotifOpen(next);
                      if (next) fetchNotifications(false);
                    }}
                    aria-label="নোটিফিকেশন"
                    className="relative flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                    >
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>

                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-emerald-100 bg-white shadow-xl overflow-hidden z-50">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-emerald-50/50">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">
                            নোটিফিকেশন
                          </h3>
                          {unreadCount > 0 && (
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                              {unreadCount} নতুন
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fetchNotifications(true)}
                            className="text-xs font-medium text-slate-600 hover:text-emerald-700 cursor-pointer"
                          >
                            রিফ্রেশ
                          </button>
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              disabled={markingRead}
                              onClick={handleMarkAllRead}
                              className="text-xs font-semibold text-emerald-700 hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              {markingRead ? "..." : "সব পঠিত"}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                        {notifLoading ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            লোড হচ্ছে...
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-500">
                            কোনো নোটিফিকেশন নেই।
                          </div>
                        ) : (
                          notifications.map((item) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => handleNotificationClick(item)}
                              className={`w-full text-left px-4 py-3 transition hover:bg-emerald-50/60 cursor-pointer flex items-start gap-3 ${
                                item.isRead ? "bg-white" : "bg-emerald-50/35"
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  item.isRead
                                    ? "bg-slate-300"
                                    : "bg-emerald-600"
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs sm:text-sm text-slate-800 leading-snug">
                                  {item.text}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                  {formatTimeAgo(item.createdAt)}
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link href="/profile" title={user.name} className="shrink-0">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Profile"}
                      className="w-9 h-9 rounded-full object-cover border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                </Link>

                <button
                  onClick={handleLogout}
                  type="button"
                  className="hidden sm:inline-flex whitespace-nowrap px-3.5 py-2 rounded-lg text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition cursor-pointer"
                >
                  লগআউট
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  aria-current={isActive("/auth/login") ? "page" : undefined}
                  className={authBtnClass("/auth/login")}
                >
                  লগইন
                </Link>
                <Link
                  href="/auth/register"
                  aria-current={isActive("/auth/register") ? "page" : undefined}
                  className={authBtnClass("/auth/register")}
                >
                  রেজিস্ট্রেশন
                </Link>
              </>
            )}

            {/* মোবাইল/ট্যাবলেট মেনু টগল */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু খুলুন"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* মোবাইল/ট্যাবলেট ড্রপডাউন মেনু */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 py-3 space-y-1">
            {visiblePrimaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2 rounded-lg text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-emerald-600 text-white"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-1 border-t border-slate-100">
              <p className="px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                গাইড
              </p>
              {guideLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3.5 py-2 rounded-lg text-sm font-medium ${
                    isActive(item.href)
                      ? "bg-emerald-600 text-white"
                      : "text-slate-700 hover:bg-emerald-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {isAdmin && (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2 rounded-lg text-sm font-medium ${
                  isActive("/dashboard")
                    ? "bg-emerald-600 text-white"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                ড্যাশবোর্ড
              </Link>
            )}

            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="mt-2 w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
              >
                লগআউট
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
