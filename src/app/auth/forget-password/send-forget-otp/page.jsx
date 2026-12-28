"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import baseurl from "@/lib/axios";

const BASE = "/auth/forget-password";
const msg = (err) => err.response?.data?.message || "Server error";

export default function SendOtpPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    const saved = sessionStorage.getItem("fp_email");
    if (!saved) router.replace(BASE);
    else setEmail(saved);
  }, [router]);

  const handleSendOtp = async () => {
    setError("");
    setLoading(true);
    try {
      await baseurl.post("/auth/send-forget-otp", null, { params: { email } });
      router.push(`${BASE}/verify-forget-otp`);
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
                আপনার ইমেইলে একটি ৬ সংখ্যার ভেরিফিকেশন কোড পাঠানো হবে, যা ৫
                মিনিট পর্যন্ত বৈধ থাকবে।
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
              <span>ধাপ ২ / ৪: ওটিপি পাঠান</span>
              <span>50%</span>
            </div>
            <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
              <div className="h-full w-2/4 bg-[#059669] rounded-full" />
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              ভেরিফিকেশন ওটিপি পাঠান
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              নিচের ইমেইল অ্যাড্রেসে ওটিপি কোড পাঠাতে বাটনে ক্লিক করুন
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3.5">
              <p className="text-xs font-medium text-emerald-700 mb-1">
                নির্বাচিত ইমেইল
              </p>
              <p className="text-sm font-semibold text-slate-800 break-all">
                {email || "লোড হচ্ছে..."}
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              onClick={handleSendOtp}
              disabled={loading || !email}
              className="w-full rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold py-3 transition shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {loading ? "ওটিপি পাঠানো হচ্ছে..." : "ওটিপি পাঠান"}
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
            <Link
              href={BASE}
              className="font-semibold text-[#059669] hover:underline"
            >
              ← ইমেইল পরিবর্তন করুন
            </Link>
            <Link
              href="/auth/login"
              className="font-semibold text-slate-600 hover:text-[#059669] hover:underline"
            >
              লগইন পেজ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
