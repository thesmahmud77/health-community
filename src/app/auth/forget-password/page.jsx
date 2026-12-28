"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import baseurl from "@/lib/axios";

const BASE = "/auth/forget-password";
const msg = (err) => err.response?.data?.message || "Server error";

export default function ForgotEmailPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const clean = email.trim().toLowerCase();
      await baseurl.get("/auth/forget-email", { params: { email: clean } });
      sessionStorage.removeItem("fp_verified");
      sessionStorage.setItem("fp_email", clean);
      router.push(`${BASE}/send-forget-otp`);
    } catch (err) {
      setError(msg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f0f7f4] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-[0_20px_50px_rgba(5,150,105,0.12)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Emerald Brand Panel */}
        <div className="md:col-span-5 relative bg-gradient-to-br from-[#047857] via-[#059669] to-[#065f46] text-white p-8 md:p-10 flex flex-col justify-between">
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2.5 bg-white text-[#047857] px-3.5 py-1.5 rounded-lg font-bold text-sm shadow-sm">
              <span>MediCare</span>
              <span className="text-xs font-semibold text-emerald-700">
                Bangladesh
              </span>
            </div>

            <div className="space-y-3 pt-2">
              <h2 className="text-2xl md:text-3xl font-bold leading-snug">
                সেরা মেডিকেল পরামর্শ ও স্বাস্থ্যসেবা কমিউনিটি
              </h2>
              <p className="text-sm text-emerald-50/90 leading-relaxed">
                আপনার অ্যাকাউন্টের ইমেইল যাচাই করে নিরাপদে ওটিপি ও নতুন
                পাসওয়ার্ড সেট করুন।
              </p>
            </div>
          </div>

          <p className="relative z-10 text-xs text-emerald-100/80 pt-8">
            © 2026 MediCare BD Community. All rights reserved.
          </p>
        </div>

        {/* Right Form Card */}
        <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          {/* Step Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-700 mb-2">
              <span>ধাপ ১ / ৪: ইমেইল যাচাই</span>
              <span>25%</span>
            </div>
            <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
              <div className="h-full w-1/4 bg-[#059669] rounded-full" />
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              পাসওয়ার্ড রিসেট
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              অ্যাকাউন্ট খুঁজে পেতে আপনার রেজিস্টার্ড ইমেইল অ্যাড্রেস দিন
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                ইমেইল অ্যাড্রেস
              </label>
              <input
                type="email"
                required
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold py-3 transition shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {loading ? "ইমেইল যাচাই হচ্ছে..." : "পরবর্তী ধাপ"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            পাসওয়ার্ড মনে পড়েছে?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#059669] hover:underline"
            >
              লগইন করুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
