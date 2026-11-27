"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

// সংখ্যা বাংলায় দেখানোর ফাংশন (যেমন 12 → ১২)
const bn = (n) => Number(n || 0).toLocaleString("bn-BD");

// তারিখ বাংলায় দেখানোর ফাংশন (যেমন ২৬ নভেম্বর, ২০২৬)
const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

// নামের প্রথম অক্ষর দিয়ে অবতার
const Avatar = ({ name = "", size = "h-11 w-11" }) => {
  const initial = name.trim().charAt(0) || "U";
  return (
    <span
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-800 text-sm font-semibold text-white shadow-xs`}
    >
      {initial}
    </span>
  );
};

// MongoDB থেকে আসা পোস্ট কার্ড
const PostCard = ({ post }) => {
  const {
    _id,
    authorName = "নাম প্রকাশে অনিচ্ছুক",
    category = "",
    status = "pending",
    visibility = "public",
    title = "",
    body = "",
    doctorInfo = "",
    homeRemedies = "",
    testsAndTips = "",
    image = "",
    createdAt,
    reactions = [],
    commentsCount = [],
  } = post || {};

  const router = useRouter();
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(false);

  const totalLikes =
    (Array.isArray(reactions) ? reactions.length : 0) + (liked ? 1 : 0);
  const commentsList = Array.isArray(commentsCount) ? commentsCount : [];

  return (
    <article className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:border-emerald-200 hover:shadow-md sm:p-6">
      {/* উপরের অংশ: লেখকের তথ্য ও স্ট্যাটাস */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={authorName} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-slate-900">{authorName}</p>
              {visibility === "private" && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  ব্যক্তিগত
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{formatDate(createdAt)}</p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
            status === "approved"
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          }`}
        >
          {status === "approved" ? "✓ যাচাইকৃত" : "যাচাই অপেক্ষমাণ"}
        </span>
      </header>

      {/* ক্যাটাগরি ব্যাজ */}
      {category && (
        <div className="mt-4">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            {category}
          </span>
        </div>
      )}

      {/* শিরোনাম ও মূল বিবরণ */}
      <div className="mt-3">
        <h2 className="text-xl font-bold leading-snug text-slate-900">
          {title}
        </h2>
        {body && (
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-[15px]">
            {body}
          </p>
        )}
      </div>

      {/* অতিরিক্ত স্বাস্থ্য তথ্য (থাকলে দেখাবে) */}
      {(homeRemedies || doctorInfo || testsAndTips) && (
        <div className="mt-4 space-y-1.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 text-xs text-slate-700 sm:text-sm">
          {homeRemedies && (
            <p>
              <span className="font-semibold text-emerald-800">
                🌿 ঘরোয়া উপায়:
              </span>{" "}
              {homeRemedies}
            </p>
          )}
          {doctorInfo && (
            <p>
              <span className="font-semibold text-emerald-800">
                🩺 ডাক্তার/ক্লিনিক:
              </span>{" "}
              {doctorInfo}
            </p>
          )}
          {testsAndTips && (
            <p>
              <span className="font-semibold text-emerald-800">
                🧪 টেস্ট ও টিপস:
              </span>{" "}
              {testsAndTips}
            </p>
          )}
        </div>
      )}

      {/* পোস্টের ছবি */}
      {image && (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
          <img
            src={image}
            alt={title || authorName}
            className="max-h-80 w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
            loading="lazy"
          />
        </div>
      )}

      {/* ডাক্তারের সতর্কবার্তা */}
      <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800">
        ⚠️ বিশেষজ্ঞের নোট: নিজ থেকে ওষুধ বন্ধ করবেন না; যেকোনো সিদ্ধান্তে
        রেজিস্টার্ড ডাক্তারের পরামর্শ নিন।
      </div>

      {/* লাইক ও মন্তব্যের সারাংশ */}
      <div className="mt-4 flex items-center justify-between border-b border-slate-100 pb-3 text-xs font-medium text-slate-500 sm:text-sm">
        <span>{bn(totalLikes)} জনের একই অভিজ্ঞতা</span>
        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="cursor-pointer transition-colors hover:text-emerald-700"
        >
          {bn(commentsList.length)} টি মন্তব্য
        </button>
      </div>

      {/* অ্যাকশন বাটনসমূহ */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setLiked((prev) => !prev)}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
            liked
              ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
              : "border border-emerald-200 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-100/70"
          }`}
        >
          {liked ? "✓ সেইম অভিজ্ঞতা" : "+ একই অভিজ্ঞতা"}
        </button>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-slate-50 sm:text-sm"
        >
          <span>💬</span>
          <span>{showComments ? "কমেন্ট লুকান" : "কমেন্ট দেখুন"}</span>
        </button>

        <button
          type="button"
          onClick={() => router.push(`/post/${_id}`)}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 sm:text-sm"
        >
          <span>বিস্তারিত দেখুন</span>
          <span>→</span>
        </button>
      </div>

      {/* মন্তব্যের তালিকা */}
      {showComments && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          {commentsList.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500 sm:text-sm">
              এখনও কোনো মন্তব্য নেই।
            </p>
          ) : (
            commentsList.map((item, index) => (
              <div
                key={item?._id || index}
                className="flex items-start gap-2.5"
              >
                <Avatar name={item?.userName} size="h-8 w-8 text-xs" />
                <div className="flex-1 rounded-xl bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200/60">
                  <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                    {item?.userName || "কমিউনিটি সদস্য"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item?.content}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </article>
  );
};

export default PostCard;
