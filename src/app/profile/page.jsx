"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import MyPosts from "../Components/MyPosts";
import ChangeAvatarButton from "../Components/Profile-Picture-Update/ChangeAvatarButton";

// তারিখ বাংলায় দেখানোর ফাংশন
const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("bn-BD", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "তথ্য নেই";

// একটি তথ্যের সারি
function InfoRow({ label, value, badge, onCopy, copied }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs font-medium text-slate-500">{label}</span>

      <div className="flex items-center gap-2 sm:justify-end">
        {badge ? (
          <span
            className={`w-fit rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              badge === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {value}
          </span>
        ) : (
          <span className="break-all text-sm font-medium text-slate-800 sm:text-right">
            {value}
          </span>
        )}

        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, loading: isPending } = useAuth();
  const [showDetails, setShowDetails] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // লোডিং স্কেলিটন
  if (isPending) {
    return (
      <div className="min-h-[calc(100vh-4.25rem)] bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 px-4 py-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="animate-pulse overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xs">
            <div className="h-24 bg-emerald-100/70" />
            <div className="space-y-3 p-6">
              <div className="-mt-16 h-20 w-20 rounded-full border-4 border-white bg-slate-200" />
              <div className="h-6 w-48 rounded bg-slate-200" />
              <div className="h-4 w-64 rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-56 animate-pulse rounded-2xl border border-emerald-100 bg-white" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-4.25rem)] items-center justify-center bg-emerald-50/40 px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-xl">
            🔒
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            প্রোফাইল দেখতে লগইন করুন
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            আপনার অ্যাকাউন্টের তথ্য ও পোস্টগুলো দেখতে আগে সাইন ইন করুন।
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            <Link
              href="/auth/login"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              লগইন করুন
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              হোম
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userId = user._id || user.id || "";
  const handleCopyId = async () => {
    if (!userId) return;
    try {
      await navigator.clipboard.writeText(String(userId));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1500);
    } catch {
      // clipboard permission fallback ignored
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.25rem)] bg-gradient-to-b from-emerald-50/70 via-slate-50/40 to-white px-3 py-5 text-slate-900 sm:px-5">
      <div className="mx-auto max-w-4xl space-y-4">
        {/* প্রোফাইল কার্ড */}
        {/* প্রোফাইল কার্ড */}
        <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xs">
          {/* Cover Banner */}
          <div className="h-24 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500" />

          <div className="px-5 pb-5 sm:px-6">
            {/* Avatar & Action Buttons Row */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="-mt-10 shrink-0">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || "Profile"}
                    className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-emerald-600 text-2xl font-bold text-white shadow-sm">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  {showDetails ? "তথ্য লুকান" : "বিস্তারিত তথ্য"}
                </button>
                <Link
                  href="/messages"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  মেসেজ
                </Link>
                <Link
                  href="/"
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  হোম
                </Link>
                <div>
                  <ChangeAvatarButton userId={user._id} />
                </div>
              </div>
            </div>

            {/* Name, Badge & Email (সবসময় সাদা অংশে পরিষ্কার দেখাবে) */}
            <div className="mt-3.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                  {user.name || "সদস্য"}
                </h1>
                {user.role && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    {user.role}
                  </span>
                )}
              </div>
              <p className="text-sm leading-normal text-slate-500">
                {user.email}
              </p>
            </div>

            {/* Quick Meta */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3.5 text-xs leading-relaxed text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span
                  className={`h-2 w-2 rounded-full ${
                    user.isEmailVerified ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                />
                {user.isEmailVerified
                  ? "ইমেইল ভেরিফাইড"
                  : "ইমেইল ভেরিফাই হয়নি"}
              </span>
              <span>যোগদান: {formatDate(user.createdAt)}</span>
            </div>

            {/* Collapsible Details */}
            {showDetails && (
              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4">
                <InfoRow label="পুরো নাম" value={user.name || "তথ্য নেই"} />
                <InfoRow label="ইমেইল" value={user.email || "তথ্য নেই"} />
                <InfoRow
                  label="ভেরিফিকেশন স্ট্যাটাস"
                  value={user.isEmailVerified ? "ভেরিফাইড" : "অপেক্ষমাণ"}
                  badge={user.isEmailVerified ? "success" : "warning"}
                />
                <InfoRow
                  label="যোগদানের তারিখ"
                  value={formatDate(user.createdAt)}
                />
                {userId && (
                  <InfoRow
                    label="User ID"
                    value={userId}
                    onCopy={handleCopyId}
                    copied={copiedId}
                  />
                )}
              </div>
            )}
          </div>
        </section>

        {/* আমার পোস্ট */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-2xs sm:p-6">
          <MyPosts />
        </section>
      </div>
    </div>
  );
}
