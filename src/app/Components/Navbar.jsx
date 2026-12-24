"use client";

import { useAuth } from "@/context/AuthContext";
import baseurl from "@/lib/axios";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import logo from "../../assest/logo.png";
import Image from "next/image";

const navLinks = [
  { href: "/", label: "হোম" },
  { href: "/prescriptions", label: "আমার মেডিসিন", private: true },
  { href: "/create-post", label: "অভিজ্ঞতা শেয়ার", private: true },
  { href: "/todo-in-pregnancy", label: "গর্ভাবস্থা-করনীয়" },
  { href: "/test-guidelines", label: "টেস্ট গাইড" },
  { href: "/messages", label: "মেসেজ" },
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
  const visibleLinks = navLinks.filter((link) => !link.private || user);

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

  // Outside click to close notification dropdown
  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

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

  const linkClass = (href) =>
    `px-4 py-2 rounded-full text-sm font-medium transition ${
      isActive(href)
        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
        : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
    }`;

  const authBtnClass = (href) =>
    `px-4 py-2 rounded-lg text-sm font-medium border transition ${
      isActive(href)
        ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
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
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="h-1 bg-gradient-to-r from-emerald-600 via-emerald-400 to-blue-400"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* লোগো */}
          <Link href="/" className="shrink-0 flex items-center gap-2">
            <Image
              src={logo}
              alt="MediCare Bangladesh"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
            <span className="text-lg font-bold tracking-wide text-emerald-700">
              MediCare Bangladesh
            </span>
          </Link>

          {/* নেভ লিংক + শুধুমাত্র অ্যাডমিনের জন্য ড্যাশবোর্ড লিংক */}
          <div className="hidden md:flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-full p-1">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}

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

          {/* ডানপাশ: নোটিফিকেশন + লগইন/রেজিস্টার অথবা প্রোফাইল + লগআউট */}
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            {isPending ? (
              <div className="w-24 h-9 rounded-lg bg-gray-100 animate-pulse"></div>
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
                    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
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

                <Link
                  href="/profile"
                  title={user.name}
                  className="flex-shrink-0"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Profile"}
                      className="w-10 h-10 rounded-full object-cover border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                </Link>

                <button
                  onClick={handleLogout}
                  type="button"
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition cursor-pointer"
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
          </div>
        </div>
      </div>
    </nav>
  );
}
