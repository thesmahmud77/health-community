"use client";

import baseurl from "@/lib/axios";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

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

const SinglePost = () => {
  const { id } = useParams();
  console.log(id);
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  // পোস্টের তথ্য ব্যাকএন্ড থেকে আনা
  useEffect(() => {
    const getPost = async () => {
      try {
        const res = await baseurl.get(`/post/${id}`);
        const postData = res?.data?.post ?? res?.data;
        console.log(postData);
        setPost(postData);
      } catch (error) {
        console.error("Failed to fetch post:", error);
      }
      setLoading(false);
    };
    getPost();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600"></span>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="py-20 text-center">
        <p className="mb-4 text-slate-600">পোস্টটি খুঁজে পাওয়া যায়নি</p>
        <Link href="/community" className="font-semibold text-emerald-700">
          কমিউনিটিতে ফিরে যান
        </Link>
      </div>
    );
  }

  const {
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

  // লাইকের মোট সংখ্যা (নিজে লাইক দিলে ১ বাড়বে)
  const totalLikes = reactions.length + (liked ? 1 : 0);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      {/* পেছনে ফেরার লিংক */}
      <Link
        href="/community"
        className="mb-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
      >
        ← কমিউনিটিতে ফিরে যান
      </Link>

      <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
        {/* উপরের অংশ: লেখকের তথ্য ও স্ট্যাটাস */}
        <header className="flex items-center gap-3">
          <Avatar name={authorName} />

          <div className="flex-1">
            <p className="font-semibold text-slate-900">{authorName}</p>
            <p className="text-xs text-slate-500">{formatDate(createdAt)}</p>
          </div>

          {status === "approved" ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              যাচাইকৃত
            </span>
          ) : (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
              যাচাই চলছে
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
        <h1 className="mt-3 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
          {title}
        </h1>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
          {body}
        </p>

        {/* ছবি */}
        {image && (
          <img
            src={image}
            alt={title}
            className="mt-4 h-60 w-full rounded-xl object-cover sm:h-80"
          />
        )}

        {/* সংখ্যার সারাংশ */}
        <div className="mt-4 flex justify-between text-sm text-slate-500">
          <span>{bn(totalLikes)} জনের একই অভিজ্ঞতা</span>
          <span>{bn(commentsCount.length)} টি মন্তব্য</span>
        </div>

        {/* বাটন */}
        <div className="mt-3 border-t border-slate-100 pt-3">
          <button
            onClick={() => setLiked(!liked)}
            className={`w-full cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition ${
              liked
                ? "bg-red-600 text-white"
                : "border border-emerald-600 text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            {liked ? "আমার একই অভিজ্ঞতা নয়" : "আমারও একই অভিজ্ঞতা"}
          </button>
        </div>
      </article>

      {/* মন্তব্যের অংশ */}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          মন্তব্য ({bn(commentsCount.length)})
        </h2>

        {commentsCount.length === 0 && (
          <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
            এখনও কোনো মন্তব্য নেই।
          </p>
        )}

        <div className="space-y-3">
          {commentsCount.map((item, index) => (
            <div key={index} className="flex gap-3">
              <Avatar name={item.userName} size="h-9 w-9 text-sm" />
              <div className="flex-1 rounded-xl bg-white px-4 py-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.userName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatDate(item.createdAt)}
                  </p>
                </div>
                <p className="mt-0.5 text-sm text-slate-600">
                  {item.content ?? item.comment}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default SinglePost;
