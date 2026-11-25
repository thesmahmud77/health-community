"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

// সংখ্যা বাংলায় দেখানোর ছোট ফাংশন (যেমন 12 → ১২)
const bn = (n) => Number(n || 0).toLocaleString("bn-BD");

// তারিখ বাংলায় দেখানোর ফাংশন (যেমন ২২ নভেম্বর, ২০২৬)
const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

// নামের প্রথম অক্ষর দিয়ে গোল ছবি (অবতার)
const Avatar = ({ name = "", size = "h-11 w-11" }) => (
  <span
    className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-800 font-semibold text-white`}
  >
    {name.trim().charAt(0)}
  </span>
);

// একটি পোস্ট দেখানোর কার্ড। ডাটা আসে MongoDB থেকে।
const PostCard = ({ post }) => {
  const {
    _id,
    authorName,
    category,
    status,
    title,
    body,
    image,
    createdAt,
    reactions = [],
    commentsCount = [], // এটা আসলে মন্তব্যের তালিকা
  } = post;
  const router = useRouter();

  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(false);

  // লাইকের মোট সংখ্যা (নিজে লাইক দিলে ১ বাড়বে)
  const totalLikes = reactions.length + (liked ? 1 : 0);

  return (
    <article className="mx-auto w-full max-w-2xl rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg sm:p-6">
      {/* উপরের অংশ: লেখকের তথ্য ও স্ট্যাটাস */}
      <header className="flex items-center gap-3">
        <Avatar name={authorName} />

        <div className="flex-1">
          <p className="font-semibold text-slate-900">{authorName}</p>
          <p className="text-xs text-slate-500">{formatDate(createdAt)}</p>
        </div>

        {status === "approved" && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3l-4.5 4.5a1 1 0 01-1.4 0l-2-2a1 1 0 111.4-1.4l1.3 1.3 3.8-3.8a1 1 0 111.4 1.4z" />
            </svg>
            যাচাইকৃত
          </span>
        )}
      </header>

      {/* ক্যাটাগরি */}
      {category && (
        <span className="mt-4 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          {category}
        </span>
      )}

      {/* শিরোনাম ও বিবরণ */}
      <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
        {title}
      </h2>
      <p className="mt-2 leading-relaxed text-slate-600">{body}</p>

      {/* ছবি */}
      {image && (
        <img
          src={image}
          alt={title}
          className="mt-4 h-60 w-full rounded-xl object-cover"
        />
      )}

      {/* সংখ্যার সারাংশ */}
      <div className="mt-4 flex justify-between text-sm text-slate-500">
        <span>{bn(totalLikes)} জনের একই অভিজ্ঞতা</span>
        <span>{bn(commentsCount.length)} টি মন্তব্য</span>
      </div>

      {/* বাটন: লাইক ও মন্তব্য */}
      <div className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3">
        <button
          onClick={() => setLiked(!liked)}
          className={`rounded-xl py-2.5 text-sm font-semibold transition ${
            liked
              ? "bg-red-600 text-white "
              : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50 cursor-pointer "
          }`}
        >
          {liked ? "" : "আমার ও একই অভিজ্ঞতা"}
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className=" hover:text-white cursor-pointer rounded-xl border border-emerald-600 py-2.5 text-sm font-semibold text-slate-700 transition  hover:bg-emerald-700"
        >
          {showComments ? "কমেন্ট বন্ধ করুন" : "কমেন্ট দেখুন"}
        </button>
        <button
          onClick={() => router.push(`/post/${_id}`)}
          className="hover:text-white cursor-pointer rounded-xl border border-emerald-600 py-2.5 text-sm font-semibold text-slate-700 transition  hover:bg-emerald-700 "
        >
          See More
        </button>
      </div>

      {/* মন্তব্যের তালিকা (বাটনে ক্লিক করলে দেখাবে) */}
      {showComments && (
        <div className="mt-4 space-y-3">
          {commentsCount.length === 0 && (
            <p className="text-sm text-slate-500">এখনও কোনো মন্তব্য নেই।</p>
          )}

          {commentsCount.map((item, index) => (
            <div key={index} className="flex gap-3">
              <Avatar name={item.userName} size="h-9 w-9 text-sm" />
              <div className="flex-1 rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  {item.userName}
                </p>
                <p className="mt-0.5 text-sm text-slate-600">{item.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
};

export default PostCard;
