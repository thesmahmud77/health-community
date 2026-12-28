"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import baseurl from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

const actionClass =
  "min-h-10 min-w-0 rounded-xl px-1 py-1.5 text-xs font-semibold leading-tight transition cursor-pointer sm:px-3 sm:text-sm";

export default function PostCard({ post, onPostUpdated }) {
  const { user } = useAuth();
  const router = useRouter();
  const currentUserId = String(user?._id || user?.id || "");
  const authorId = String(post?.authorId?._id || post?.authorId || "");
  const canMessage = Boolean(authorId) && authorId !== currentUserId;

  const [reactions, setReactions] = useState(
    Array.isArray(post?.reactions) ? post.reactions : [],
  );
  const [comments, setComments] = useState(
    Array.isArray(post?.commentsCount) ? post.commentsCount : [],
  );
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [reacting, setReacting] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Parent থেকে post আপডেট হলে local state sync রাখা
  useEffect(() => {
    setReactions(Array.isArray(post?.reactions) ? post.reactions : []);
    setComments(Array.isArray(post?.commentsCount) ? post.commentsCount : []);
  }, [post?._id, post?.reactions, post?.commentsCount]);

  const likeCount = useMemo(
    () => reactions.filter((r) => r.type === "like").length,
    [reactions],
  );

  const isLiked = useMemo(
    () =>
      Boolean(currentUserId) &&
      reactions.some(
        (r) => String(r.userId) === currentUserId && r.type === "like",
      ),
    [reactions, currentUserId],
  );

  const handleMessage = () => {
    router.push(user ? `/message?userId=${authorId}` : "/auth/login");
  };

  const handleToggleLike = async () => {
    if (reacting || !post?._id) return;
    setReacting(true);
    setErrorMsg("");

    try {
      const res = await baseurl.post(`/api/posts/${post._id}/reaction`, {
        type: "like",
      });

      const updatedReactions = Array.isArray(res.data?.reactions)
        ? res.data.reactions
        : reactions;

      setReactions(updatedReactions);
      onPostUpdated?.(post._id, { reactions: updatedReactions });
    } catch (err) {
      console.error("Reaction error:", err);
      const status = err?.response?.status;
      setErrorMsg(
        err?.response?.data?.message ||
          (status ? `রিঅ্যাকশন ব্যর্থ (HTTP ${status})` : "নেটওয়ার্ক সমস্যা"),
      );
    } finally {
      setReacting(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submittingComment || !post?._id) return;

    setSubmittingComment(true);
    setErrorMsg("");

    try {
      const res = await baseurl.post(`/api/posts/${post._id}/comment`, {
        comment: trimmed,
      });

      const nextComments = Array.isArray(res.data?.commentsCount)
        ? res.data.commentsCount
        : [
            ...comments,
            {
              userId: currentUserId,
              comment: trimmed,
              authorName: user?.name || "You",
            },
          ];

      setComments(nextComments);
      setCommentText("");
      setShowComments(true);
      onPostUpdated?.(post._id, { commentsCount: nextComments });
    } catch (err) {
      console.error("Comment error:", err);
      const status = err?.response?.status;
      setErrorMsg(
        err?.response?.data?.message ||
          (status ? `কমেন্ট ব্যর্থ (HTTP ${status})` : "নেটওয়ার্ক সমস্যা"),
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <article className="w-full min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs sm:space-y-4 sm:rounded-2xl sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
            {post.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="break-all">{post.authorName}</span>
            <span>•</span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
              {post.category}
            </span>
          </div>
        </div>
        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
          {post.postType}
        </span>
      </div>

      {/* Body */}
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
        {post.body}
      </p>

      {post.image && (
        <img
          src={post.image}
          alt={post.title}
          className="max-h-60 w-full rounded-lg border border-slate-100 object-cover sm:max-h-80 sm:rounded-xl"
        />
      )}

      {/* Counts */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <span>সহমত: {likeCount}</span>
        <span>কমেন্ট: {comments.length}</span>
      </div>

      {errorMsg && (
        <p className="break-words rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </p>
      )}

      {/* Actions */}
      <div
        className={`grid ${canMessage ? "grid-cols-3" : "grid-cols-2"} gap-1.5 border-t border-slate-100 pt-2 sm:gap-2`}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={reacting}
          className={`${actionClass} ${
            isLiked
              ? "bg-emerald-600 text-white"
              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          {reacting ? "..." : isLiked ? "✓ সহমত দিয়েছেন" : "👍 সহমত"}
        </button>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className={`${actionClass} bg-slate-100 text-slate-700 hover:bg-slate-200`}
        >
          💬 কমেন্ট ({comments.length})
        </button>

        {canMessage && (
          <button
            type="button"
            onClick={handleMessage}
            className={`${actionClass} bg-emerald-50 text-emerald-800 hover:bg-emerald-100`}
          >
            ✉️ মেসেজ
          </button>
        )}
      </div>

      {/* Comment Box */}
      {showComments && (
        <div className="space-y-3 border-t border-slate-100 pt-3">
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="কমেন্ট লিখুন..."
              disabled={submittingComment}
              // মোবাইলে 16px রাখলে iOS নিজে থেকে zoom করে না
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-base focus:border-emerald-500 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="h-10 shrink-0 cursor-pointer rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-300 sm:px-4"
            >
              {submittingComment ? "..." : "পাঠান"}
            </button>
          </form>

          <div className="max-h-56 space-y-2 overflow-y-auto sm:max-h-72">
            {comments.length === 0 ? (
              <p className="text-xs text-slate-400">এখনো কোনো কমেন্ট নেই।</p>
            ) : (
              comments.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <p className="break-words font-semibold text-slate-700">
                    {item.authorName ||
                      `User #${String(item.userId || "").slice(-4)}`}
                  </p>
                  <p className="mt-0.5 whitespace-pre-wrap break-words text-slate-600">
                    {item.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </article>
  );
}
