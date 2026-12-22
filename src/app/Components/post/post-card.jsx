"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import baseurl from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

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
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{post.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {post.authorName} •{" "}
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 font-medium">
              {post.category}
            </span>
          </p>
        </div>
        <span className="text-[11px] rounded-md bg-slate-100 px-2 py-1 text-slate-600">
          {post.postType}
        </span>
      </div>

      {/* Body */}
      <p className="text-sm text-slate-700 whitespace-pre-wrap">{post.body}</p>

      {post.image && (
        <img
          src={post.image}
          alt={post.title}
          className="w-full max-h-80 object-cover rounded-xl border border-slate-100"
        />
      )}

      {/* Counts */}
      <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
        <span>সহমত: {likeCount}</span>
        <span>কমেন্ট: {comments.length}</span>
      </div>

      {errorMsg && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </p>
      )}

      {/* Actions */}
      <div
        className={`grid ${canMessage ? "grid-cols-3" : "grid-cols-2"} gap-2 border-t border-slate-100 pt-2`}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={reacting}
          className={`h-9 rounded-xl text-sm font-semibold transition cursor-pointer ${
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
          className="h-9 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
        >
          💬 কমেন্ট ({comments.length})
        </button>

        {canMessage && (
          <button
            type="button"
            onClick={handleMessage}
            className="h-9 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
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
              placeholder="আপনার মতামত বা কমেন্ট লিখুন..."
              disabled={submittingComment}
              className="flex-1 h-9 px-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="px-4 h-9 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-300 cursor-pointer"
            >
              {submittingComment ? "..." : "পাঠান"}
            </button>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-xs text-slate-400">এখনো কোনো কমেন্ট নেই।</p>
            ) : (
              comments.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <p className="font-semibold text-slate-700">
                    {item.authorName ||
                      `User #${String(item.userId || "").slice(-4)}`}
                  </p>
                  <p className="text-slate-600 mt-0.5 whitespace-pre-wrap">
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
