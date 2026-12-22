"use client";

import baseurl from "@/lib/axios";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";

const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_LABELS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedIds, setExpandedIds] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchMyPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await baseurl.get("/api/my-posts");
      const list = Array.isArray(res.data?.posts) ? res.data.posts : [];
      setPosts(list);
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "পোস্ট আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyPosts();
  }, [fetchMyPosts]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyId = async (post) => {
    const value = post.PostId || post._id;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(post._id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard permission fallback ignored
    }
  };

  const handleDelete = async (post) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "পোস্টটি ডিলিট করবেন?",
      text: post.title,
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, ডিলিট",
      cancelButtonText: "না",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    setBusyId(post._id);
    try {
      await baseurl.delete(`/api/post/${post._id}`);
      setPosts((prev) => prev.filter((item) => item._id !== post._id));

      await Swal.fire({
        icon: "success",
        title: "পোস্ট ডিলিট হয়েছে",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "ডিলিট ব্যর্থ হয়েছে",
        text: error.response?.data?.message || "পোস্ট ডিলিট করা যায়নি",
      });
    } finally {
      setBusyId(null);
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return posts.filter((post) => {
      const st = (post.status || "pending").toLowerCase();
      const matchesStatus = statusFilter === "all" || st === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      return (
        (post.title || "").toLowerCase().includes(q) ||
        (post.body || "").toLowerCase().includes(q) ||
        (post.category || "").toLowerCase().includes(q) ||
        (post.PostId || "").toLowerCase().includes(q)
      );
    });
  }, [posts, searchTerm, statusFilter]);

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-emerald-800">আমার পোস্ট</h2>
          <p className="text-xs text-slate-500">
            মোট {filteredPosts.length}টি পোস্ট দেখানো হচ্ছে
          </p>
        </div>

        <button
          type="button"
          onClick={fetchMyPosts}
          disabled={loading}
          className="h-8 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}
        </button>
      </div>

      {/* Search & Filter */}
      {posts.length > 0 && (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="শিরোনাম, ক্যাটাগরি বা ID দিয়ে খুঁজুন..."
            className="h-9 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">সব স্ট্যাটাস</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      )}

      {/* States */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-40 w-full bg-slate-100" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
          {errorMsg}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {posts.length === 0
              ? "এখনো কোনো পোস্ট নেই।"
              : "এই ফিল্টারে কোনো পোস্ট মেলেনি।"}
          </p>
          {posts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="mt-3 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              ফিল্টার রিসেট করুন
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredPosts.map((post) => {
            const st = (post.status || "pending").toLowerCase();
            const isExpanded = Boolean(expandedIds[post._id]);
            const likeCount = Array.isArray(post.reactions)
              ? post.reactions.filter((r) => r.type === "like").length
              : 0;
            const commentCount = Array.isArray(post.commentsCount)
              ? post.commentsCount.length
              : 0;
            const dateText = post.createdAt
              ? new Date(post.createdAt).toLocaleDateString("bn-BD", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "";

            return (
              <article
                key={post._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
              >
                {/* Media / Top Banner */}
                <div className="relative h-40 w-full overflow-hidden bg-emerald-50/70">
                  {post.image ? (
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-emerald-700/70">
                      {post.category || "Health Post"}
                    </div>
                  )}

                  <span
                    className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${
                      STATUS_STYLES[st] ||
                      "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {STATUS_LABELS[st] || post.status || "Pending"}
                  </span>

                  {post.visibility && (
                    <span className="absolute top-3 right-3 rounded-full bg-slate-900/70 px-2.5 py-0.5 text-[10px] font-medium text-white">
                      {post.visibility}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    {post.category && (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                        {post.category}
                      </span>
                    )}
                    {dateText && <span>• {dateText}</span>}
                  </div>

                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-emerald-800 transition">
                    {post.title}
                  </h3>

                  <p
                    className={`mt-1.5 text-xs leading-relaxed text-slate-600 whitespace-pre-wrap ${
                      isExpanded ? "" : "line-clamp-3"
                    }`}
                  >
                    {post.body}
                  </p>

                  {post.body && post.body.length > 140 && (
                    <button
                      type="button"
                      onClick={() => toggleExpand(post._id)}
                      className="mt-1 w-fit text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      {isExpanded ? "সংক্ষিপ্ত করুন" : "আরও পড়ুন"}
                    </button>
                  )}

                  {/* Engagement & ID Row */}
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 mt-4 text-[11px] text-slate-500">
                    <div className="flex items-center gap-3">
                      <span>👍 {likeCount}</span>
                      <span>💬 {commentCount}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyId(post)}
                      title="Post ID কপি করুন"
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                    >
                      {copiedId === post._id
                        ? "Copied!"
                        : post.PostId || `#${String(post._id).slice(-6)}`}
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Link
                      href={`/post/${post._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
                    >
                      View More
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      disabled={busyId === post._id}
                      className="inline-flex h-8 items-center rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                    >
                      {busyId === post._id ? "ডিলিট হচ্ছে..." : "ডিলিট"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
