"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import adminUrl from "@/lib/adminUrl";

const initialStats = {
  totalPost: 0,
  publicPost: 0,
  privatePost: 0,
  approvedPost: 0,
  pendingPost: 0,
};

const cards = [
  {
    key: "totalPost",
    label: "মোট পোস্ট",
    hint: "সব পোস্ট",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-600",
    numColor: "text-gray-900",
  },
  {
    key: "publicPost",
    label: "পাবলিক পোস্ট",
    hint: "সবাই দেখতে পারে",
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    bar: "bg-teal-500",
    numColor: "text-teal-700",
  },
  {
    key: "privatePost",
    label: "প্রাইভেট পোস্ট",
    hint: "শুধু লেখক দেখতে পারে",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    bar: "bg-slate-500",
    numColor: "text-slate-700",
  },
  {
    key: "approvedPost",
    label: "অনুমোদিত পোস্ট",
    hint: "Approved",
    badge: "bg-green-50 text-green-700 border-green-200",
    bar: "bg-green-600",
    numColor: "text-green-700",
  },
  {
    key: "pendingPost",
    label: "অপেক্ষমাণ পোস্ট",
    hint: "Pending review",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    bar: "bg-amber-500",
    numColor: "text-amber-700",
  },
];

const toPercent = (part, total) => {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((part / total) * 100)));
};

const Page = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const user = session?.user;
  const isAdmin = user?.role?.toLowerCase() === "admin";

  // অ্যাক্সেস চেক
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }
    if (!isAdmin) {
      router.replace("/");
    }
  }, [isPending, user, isAdmin, router]);

  // ডেটা ফেচ
  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminUrl.get("/overview");
      const payload = res.data?.data || res.data || {};
      setStats({
        ...initialStats,
        ...payload,
      });
    } catch (err) {
      console.error(err);
      setError("ডেটা লোড করা যায়নি, আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !user || !isAdmin) return;
    fetchOverview();
  }, [isPending, user, isAdmin, fetchOverview]);

  if (isPending || !user || !isAdmin) {
    return (
      <div className="py-12 text-center text-sm text-gray-500">
        অ্যাক্সেস যাচাই করা হচ্ছে...
      </div>
    );
  }

  const total = Number(stats.totalPost) || 0;
  const publicCount = Number(stats.publicPost) || 0;
  const privateCount = Number(stats.privatePost) || 0;
  const approvedCount = Number(stats.approvedPost) || 0;
  const pendingCount = Number(stats.pendingPost) || 0;

  const baseForShare =
    total > 0
      ? total
      : Math.max(publicCount + privateCount, approvedCount + pendingCount, 1);

  const publicPct = toPercent(publicCount, baseForShare);
  const privatePct = toPercent(privateCount, baseForShare);
  const approvedPct = toPercent(approvedCount, baseForShare);
  const pendingPct = toPercent(pendingCount, baseForShare);

  const barChartItems = [
    {
      label: "মোট পোস্ট",
      value: total,
      pct: total > 0 ? 100 : 0,
      color: "bg-emerald-600",
    },
    {
      label: "পাবলিক",
      value: publicCount,
      pct: publicPct,
      color: "bg-teal-500",
    },
    {
      label: "প্রাইভেট",
      value: privateCount,
      pct: privatePct,
      color: "bg-slate-500",
    },
    {
      label: "অনুমোদিত",
      value: approvedCount,
      pct: approvedPct,
      color: "bg-green-600",
    },
    {
      label: "অপেক্ষমাণ",
      value: pendingCount,
      pct: pendingPct,
      color: "bg-amber-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 px-5 sm:px-6 py-5 text-white shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-50 mb-1.5">
            MediCare Bangladesh
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            অ্যাডমিন ওভারভিউ
          </h1>
          <p className="text-xs sm:text-sm text-emerald-50/90 mt-1">
            কমিউনিটির সব পোস্টের সারসংক্ষেপ এক নজরে
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOverview}
          disabled={loading}
          className="h-9 px-3.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-medium text-white transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchOverview}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
        {cards.map((card) => {
          const rawVal = Number(stats[card.key] ?? 0);
          const formattedVal = Number.isNaN(rawVal)
            ? 0
            : rawVal.toLocaleString("bn-BD");

          return (
            <div
              key={card.key}
              className="h-full relative overflow-hidden rounded-2xl border border-gray-200/90 bg-white p-4 pl-5 shadow-2xs hover:border-emerald-300 hover:shadow-sm transition flex flex-col justify-between"
            >
              <span
                className={`absolute left-0 top-0 h-full w-1.5 ${card.bar}`}
              />

              <div>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${card.badge}`}
                >
                  {card.hint}
                </span>
                <p className="mt-3 text-xs sm:text-sm font-medium text-gray-500">
                  {card.label}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-gray-50">
                {loading ? (
                  <div className="h-8 w-16 animate-pulse rounded-lg bg-emerald-50" />
                ) : (
                  <p
                    className={`text-2xl sm:text-3xl font-bold ${card.numColor}`}
                  >
                    {formattedVal}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Graphs Section Below Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Graph 1: Vertical Column Bar Chart */}
        <div className="h-full rounded-2xl border border-gray-200/90 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  পোস্ট পরিসংখ্যান গ্রাফ
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  ক্যাটাগরি অনুযায়ী পোস্টের তুলনামূলক অবস্থান
                </p>
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Bar View
              </span>
            </div>

            {loading ? (
              <div className="h-52 animate-pulse rounded-xl bg-gray-100" />
            ) : (
              <div className="h-52 pt-4 px-2 border-b border-gray-100 grid grid-cols-5 gap-3 items-end">
                {barChartItems.map((item) => (
                  <div
                    key={item.label}
                    className="h-full flex flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-bold text-gray-800">
                      {item.value.toLocaleString("bn-BD")}
                    </span>
                    <div className="w-full max-w-12 h-36 bg-gray-100 rounded-t-xl flex items-end overflow-hidden">
                      <div
                        style={{
                          height: `${Math.max(item.pct, item.value > 0 ? 8 : 0)}%`,
                        }}
                        className={`w-full ${item.color} rounded-t-xl transition-all duration-500`}
                        title={`${item.label}: ${item.value} (${item.pct}%)`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2 text-center">
            {barChartItems.map((item) => (
              <span
                key={item.label}
                className="text-[11px] font-medium text-gray-600 truncate"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Graph 2: Distribution Breakdown (Visibility & Approval) */}
        <div className="h-full rounded-2xl border border-gray-200/90 bg-white p-5 shadow-2xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  ভিজিবিলিটি ও রিভিউ অনুপাত
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  পাবলিক/প্রাইভেট এবং অ্যাপ্রুভড/পেন্ডিং হার
                </p>
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Ratio
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                <div className="h-14 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-14 animate-pulse rounded-xl bg-gray-100" />
              </div>
            ) : (
              <div className="space-y-5">
                {/* Visibility Ratio Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-gray-700">
                      পাবলিক ({publicPct}%) vs প্রাইভেট ({privatePct}%)
                    </span>
                    <span className="text-gray-400">
                      মোট {baseForShare.toLocaleString("bn-BD")}
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-gray-100 overflow-hidden flex">
                    <div
                      style={{ width: `${publicPct}%` }}
                      className="h-full bg-teal-500 transition-all duration-500"
                    />
                    <div
                      style={{ width: `${privatePct}%` }}
                      className="h-full bg-slate-500 transition-all duration-500"
                    />
                  </div>
                </div>

                {/* Approval Ratio Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-gray-700">
                      অনুমোদিত ({approvedPct}%) vs অপেক্ষমাণ ({pendingPct}%)
                    </span>
                    <span className="text-amber-700 font-semibold">
                      Pending: {pendingCount.toLocaleString("bn-BD")}
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-gray-100 overflow-hidden flex">
                    <div
                      style={{ width: `${approvedPct}%` }}
                      className="h-full bg-green-600 transition-all duration-500"
                    />
                    <div
                      style={{ width: `${pendingPct}%` }}
                      className="h-full bg-amber-500 transition-all duration-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-4 text-xs text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              পাবলিক
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              প্রাইভেট
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
              অনুমোদিত
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              অপেক্ষমাণ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
