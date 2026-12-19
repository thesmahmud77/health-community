"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import baseurl from "@/lib/axios";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const email = searchParams.get("email");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("ইমেইল পাওয়া যায়নি। আবার রেজিস্ট্রেশন করুন।");
      return;
    }

    if (otp.length !== 6) {
      setError("৬ ডিজিটের OTP দিন");
      return;
    }

    setLoading(true);
    try {
      // সার্ভার OTP মিলিয়ে ইউজার ভেরিফাই করে ও কুকি সেট করে দেয়
      const res = await baseurl.post("/auth/otp-verify", {
        email,
        inputOtp: otp,
      });

      if (!res.data?.success) {
        throw new Error(res.data?.message || "ভেরিফাই করা যায়নি");
      }

      setUser(res.data.user);
      router.replace("/");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "কিছু একটা সমস্যা হয়েছে",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 text-black">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-center mb-2">OTP ভেরিফিকেশন</h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          <span className="font-medium text-gray-700">{email}</span> এ পাঠানো ৬
          ডিজিটের কোড দিন
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="______"
            className="w-full p-3 text-center text-2xl tracking-[0.5em] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          {error && (
            <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white p-3 rounded-lg hover:bg-emerald-700 transition font-medium text-sm disabled:opacity-60 cursor-pointer"
          >
            {loading ? "যাচাই করা হচ্ছে..." : "ভেরিফাই করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">লোড হচ্ছে...</div>}>
      <VerifyOtpForm />
    </Suspense>
  );
}
