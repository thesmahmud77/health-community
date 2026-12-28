"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import baseurl from "@/lib/axios";

const BASE = "/auth/login";
const msg = (err) => err.response?.data?.message || "Server error";

const EyeIcon = ({ open }) =>
  open ? (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  ) : (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );

export default function ResetPasswordPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const router = useRouter();

  // LoginPage-এর মতো পাসওয়ার্ড শর্তসমূহ
  const hasLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&]/.test(password);
  const isStrongPassword =
    hasLength && hasLower && hasUpper && hasNumber && hasSpecial;
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  useEffect(() => {
    const savedEmail = sessionStorage.getItem("fp_email");
    const verified = sessionStorage.getItem("fp_verified");
    if (!savedEmail || verified !== "true") {
      router.replace(BASE);
    } else {
      setEmail(savedEmail);
    }
  }, [router]);

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    const userEmail = sessionStorage.getItem("fp_email") || email;
    if (!userEmail) {
      return setError("Email not found. Please start again.");
    }
    if (!isStrongPassword) {
      return setError("পাসওয়ার্ডের শর্তগুলো পূরণ হয়নি");
    }
    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      await baseurl.post("/auth/restart-password", {
        password,
        email: userEmail,
      });
      // sessionStorage.removeItem("fp_email");
      sessionStorage.removeItem("fp_verified");
      setShowSuccessModal(true);
    } catch (err) {
      setError(msg(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoToLogin = () => {
    setShowSuccessModal(false);
    router.push("/auth/login");
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f0f7f4] flex items-center justify-center px-4 py-10 relative">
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
                একটি শক্তিশালী নতুন পাসওয়ার্ড সেট করুন এবং নিরাপদে আপনার
                অ্যাকাউন্টে ফিরে আসুন।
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
              <span>ধাপ ৪ / ৪: নতুন পাসওয়ার্ড</span>
              <span>100%</span>
            </div>
            <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
              <div className="h-full w-full bg-[#059669] rounded-full" />
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              নতুন পাসওয়ার্ড সেট করুন
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {email ? (
                <>
                  অ্যাকাউন্ট:{" "}
                  <span className="font-semibold text-slate-700">{email}</span>
                </>
              ) : (
                "আপনার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড দিন"
              )}
            </p>
          </div>

          <form
            onSubmit={handleReset}
            noValidate
            className="space-y-4"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setActiveField(null);
              }
            }}
          >
            {/* নতুন পাসওয়ার্ড */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                নতুন পাসওয়ার্ড
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="নতুন পাসওয়ার্ড"
                  value={password}
                  onFocus={() => setActiveField("password")}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 pr-11 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 focus:outline-none cursor-pointer"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>

              {activeField === "password" && (
                <div className="mt-2 p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs space-y-1">
                  <p
                    className={
                      hasLength
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }
                  >
                    {hasLength ? "✔" : "○"} অন্তত ৮ অক্ষরের হতে হবে
                  </p>
                  <p
                    className={
                      hasUpper
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }
                  >
                    {hasUpper ? "✔" : "○"} অন্তত একটি বড় হাতের অক্ষর (A-Z)
                    থাকতে হবে
                  </p>
                  <p
                    className={
                      hasLower
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }
                  >
                    {hasLower ? "✔" : "○"} অন্তত একটি ছোট হাতের অক্ষর (a-z)
                    থাকতে হবে
                  </p>
                  <p
                    className={
                      hasNumber
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }
                  >
                    {hasNumber ? "✔" : "○"} অন্তত একটি সংখ্যা (0-9) থাকতে হবে
                  </p>
                  <p
                    className={
                      hasSpecial
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }
                  >
                    {hasSpecial ? "✔" : "○"} অন্তত একটি বিশেষ চরিত্র (@$!%*?&)
                    থাকতে হবে
                  </p>
                </div>
              )}
            </div>

            {/* পাসওয়ার্ড নিশ্চিত করুন */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="নতুন পাসওয়ার্ড আবার লিখুন"
                  value={confirmPassword}
                  onFocus={() => setActiveField("confirmPassword")}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 pr-11 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "কনফার্ম পাসওয়ার্ড লুকান"
                      : "কনফার্ম পাসওয়ার্ড দেখুন"
                  }
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 focus:outline-none cursor-pointer"
                >
                  <EyeIcon open={showConfirmPassword} />
                </button>
              </div>

              {activeField === "confirmPassword" &&
                confirmPassword.length > 0 && (
                  <div className="mt-2 p-2 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs">
                    <p
                      className={
                        passwordsMatch
                          ? "text-emerald-700 font-medium"
                          : "text-red-500 font-medium"
                      }
                    >
                      {passwordsMatch
                        ? "✔ পাসওয়ার্ড দুটি মিলেছে"
                        : "○ পাসওয়ার্ড দুটি মিলছে না"}
                    </p>
                  </div>
                )}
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
              {loading ? "রিসেট হচ্ছে..." : "পাসওয়ার্ড রিসেট করুন"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            <Link
              href="/auth/login"
              className="font-semibold text-[#059669] hover:underline"
            >
              ← লগইন পেজে ফিরে যান
            </Link>
          </div>
        </div>
      </div>

      {/* Password Reset Success Modal */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-success-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl border border-emerald-100 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#059669]">
              <svg
                className="h-7 w-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h2
                id="reset-success-title"
                className="text-xl font-bold text-slate-900"
              >
                পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                {email ? (
                  <>
                    <span className="font-semibold text-slate-700">
                      {email}
                    </span>{" "}
                    অ্যাকাউন্টের নতুন পাসওয়ার্ড সেট করা হয়েছে। এখন লগইন করতে
                    পারবেন।
                  </>
                ) : (
                  "আপনার নতুন পাসওয়ার্ড সেট করা হয়েছে। এখন লগইন করতে পারবেন।"
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoToLogin}
              className="w-full rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold py-3 transition shadow-sm cursor-pointer"
            >
              লগইন পেজে যান
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
