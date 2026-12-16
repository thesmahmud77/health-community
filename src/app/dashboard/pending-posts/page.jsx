"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import adminUrl from "@/lib/adminUrl";
import { authClient } from "@/lib/auth-client";

export default function PendingPostsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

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

  const fetchPendingPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await adminUrl.get("/pending-post");
      const list = Array.isArray(res.data?.pendingPostArray)
        ? res.data.pendingPostArray
        : Array.isArray(res.data)
          ? res.data
          : [];
      setPosts(list);
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || "Pending পোস্ট লোড করা যায়নি",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && user && isAdmin) {
      fetchPendingPosts();
    }
  }, [isPending, user, isAdmin, fetchPendingPosts]);

  // নতুন উইন্ডো/ট্যাবে সিঙ্গেল পোস্ট ডিটেইলস পেজে যাওয়া
  const handleViewMore = (post) => {
    const postParamId = post._id || post.PostId;
    if (!postParamId) return;
    window.open(`/post/${postParamId}`, "_blank", "noopener,noreferrer");
  };

  // স্ট্যাটাস আপডেট
  const handleUpdateStatus = async (post) => {
    const targetId = post._id || post.PostId;

    const { value: nextStatus } = await Swal.fire({
      title: "পোস্টের স্ট্যাটাস পরিবর্তন করুন",
      input: "select",
      inputOptions: {
        approved: "Approved",
        pending: "Pending",
        rejected: "Rejected",
      },
      inputValue: post.status || "pending",
      showCancelButton: true,
      confirmButtonText: "আপডেট করুন",
      cancelButtonText: "বাতিল",
      confirmButtonColor: "#059669",
    });

    if (!nextStatus) return;

    setBusyId(targetId);
    try {
      await adminUrl.patch(`/post-status/${targetId}`, { status: nextStatus });

      setPosts((prev) =>
        nextStatus === "pending"
          ? prev.map((item) =>
              (item._id || item.PostId) === targetId
                ? { ...item, status: nextStatus }
                : item,
            )
          : prev.filter((item) => (item._id || item.PostId) !== targetId),
      );

      await Swal.fire({
        icon: "success",
        title: `স্ট্যাটাস "${nextStatus}" হয়েছে`,
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "আপডেট ব্যর্থ হয়েছে",
        text: error.response?.data?.message || "স্ট্যাটাস আপডেট করা যায়নি",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setBusyId(null);
    }
  };

  // পোস্ট ডিলিট
  const handleDelete = async (post) => {
    const targetId = post._id || post.PostId;

    const confirm = await Swal.fire({
      icon: "warning",
      title: "পোস্টটি ডিলিট করবেন?",
      text: post.title || targetId,
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, ডিলিট",
      cancelButtonText: "না",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    setBusyId(targetId);
    try {
      await adminUrl.delete(`/delete-post/${targetId}`);

      setPosts((prev) =>
        prev.filter((item) => (item._id || item.PostId) !== targetId),
      );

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
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || !user || !isAdmin) {
    return (
      <div className="py-12 text-center text-sm text-gray-500">
        অ্যাক্সেস যাচাই করা হচ্ছে...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Pending Posts
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            রিভিউ অপেক্ষমাণ পোস্টসমূহ — মোট{" "}
            <span className="font-semibold text-amber-700">{posts.length}</span>{" "}
            টি
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPendingPosts}
          disabled={loading}
          className="h-9 px-3.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
        >
          {loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}
        </button>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Cards Grid */}
      {loading ? (
        <div className="py-14 text-center text-sm text-gray-500 border border-gray-100 rounded-xl">
          পেন্ডিং পোস্ট লোড হচ্ছে...
        </div>
      ) : posts.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-xl p-10 text-center text-sm text-gray-500">
          কোনো পেন্ডিং পোস্ট পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {posts.map((post, index) => {
            const cardId = post._id || post.PostId;
            const isCardBusy = busyId === cardId;

            return (
              <article
                key={cardId}
                className="h-full flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-4 shadow-2xs hover:border-emerald-300 hover:shadow-sm transition"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-gray-400">
                        #{index + 1}
                      </span>
                      <span className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                        {post.category || "-"}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-medium rounded-full border ${
                          post.visibility === "private"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {post.visibility || "public"}
                      </span>
                    </div>

                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 shrink-0">
                      {post.status || "pending"}
                    </span>
                  </div>

                  {/* Image + Title + Body */}
                  <div className="flex items-start gap-3">
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={post.title || "Post"}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                        POST
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-gray-900 text-sm sm:text-base line-clamp-1">
                        {post.title || "Untitled"}
                      </h2>
                      <p className="text-xs text-gray-500 line-clamp-2 min-h-[36px] mt-1 leading-relaxed">
                        {post.body || "-"}
                      </p>
                    </div>
                  </div>

                  {/* Author & Meta */}
                  <div className="rounded-xl bg-gray-50 px-3 py-2 text-xs text-gray-600 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800 truncate">
                        {post.authorName || "Anonymous"}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {post.PostId || "-"} • {post.postType || "-"}
                      </p>
                    </div>
                    <span className="text-[11px] text-gray-400 shrink-0">
                      {post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString("bn-BD")
                        : "-"}
                    </span>
                  </div>
                </div>

                {/* Equal-Height Action Buttons */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isCardBusy}
                    onClick={() => handleViewMore(post)}
                    className="h-9 flex-1 px-2.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white disabled:opacity-50 transition"
                  >
                    View More
                  </button>

                  <button
                    type="button"
                    disabled={isCardBusy}
                    onClick={() => handleUpdateStatus(post)}
                    className="h-9 flex-1 px-2.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center border border-gray-300 bg-white text-gray-700 hover:bg-gray-400 disabled:opacity-50 transition"
                  >
                    Update Status
                  </button>

                  <button
                    type="button"
                    disabled={isCardBusy}
                    onClick={() => handleDelete(post)}
                    className="h-9 px-3 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
