"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import { authClient } from "@/lib/auth-client";
import adminUrl from "@/lib/adminUrl";

const statusBadgeStyle = {
  approved: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function AllPostsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // অ্যাডমিন অ্যাক্সেস যাচাই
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

  // সব পোস্ট লোড করা
  const fetchAllPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await adminUrl.get("/all-post");
      console.log("All Post", res);
      const list = Array.isArray(res.data?.posts)
        ? res.data.posts
        : Array.isArray(res.data)
          ? res.data
          : [];
      setPosts(list);
    } catch (error) {
      const status = error.response?.status;
      const serverMsg = error.response?.data?.message || error.message;
      setErrorMsg(
        status
          ? `সব পোস্ট লোড করা যায়নি (${status}): ${serverMsg}`
          : `সব পোস্ট লোড করা যায়নি: ${serverMsg}`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && user && isAdmin) {
      fetchAllPosts();
    }
  }, [isPending, user, isAdmin, fetchAllPosts]);

  // View বাটন: নতুন উইন্ডো/ট্যাবে সিঙ্গেল পোস্ট ডিটেইলস পেজ
  const handleView = (post) => {
    const postParamId = post._id || post.PostId;
    if (!postParamId) return;
    window.open(`/post/${postParamId}`, "_blank", "noopener,noreferrer");
  };

  // Delete বাটন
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

  // সার্চ ও স্ট্যাটাস ফিল্টার
  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesStatus =
        statusFilter === "all" ||
        (post.status || "").toLowerCase() === statusFilter;

      if (!matchesStatus) return false;
      if (!q) return true;

      return (
        (post.title || "").toLowerCase().includes(q) ||
        (post.authorName || "").toLowerCase().includes(q) ||
        (post.category || "").toLowerCase().includes(q) ||
        (post.PostId || "").toLowerCase().includes(q)
      );
    });
  }, [posts, searchTerm, statusFilter]);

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
            All Posts
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            প্ল্যাটফর্মের সব পোস্ট — মোট{" "}
            <span className="font-semibold text-emerald-700">
              {filteredPosts.length.toLocaleString("bn-BD")}
            </span>{" "}
            টি
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAllPosts}
          disabled={loading}
          className="h-9 px-3.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
        >
          {loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}
        </button>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="শিরোনাম, লেখক, ক্যাটাগরি বা Post ID দিয়ে খুঁজুন..."
          className="flex-1 h-9 px-3.5 text-xs sm:text-sm rounded-lg border border-gray-300 bg-white text-gray-800 focus:outline-none focus:border-emerald-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 text-xs sm:text-sm rounded-lg border border-gray-300 bg-white text-gray-700 focus:outline-none focus:border-emerald-500"
        >
          <option value="all">সব স্ট্যাটাস</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="py-14 text-center text-sm text-gray-500 border border-gray-100 rounded-xl">
          সব পোস্ট লোড হচ্ছে...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-xl p-10 text-center text-sm text-gray-500">
          কোনো পোস্ট পাওয়া যায়নি।
        </div>
      ) : (
        <div className="max-h-[450px] overflow-auto border border-gray-200 rounded-xl shadow-2xs">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 sticky top-0 z-10 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Post</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredPosts.map((post, index) => {
                const rowId = post._id || post.PostId;
                const isRowBusy = busyId === rowId;
                const st = (post.status || "pending").toLowerCase();

                return (
                  <tr
                    key={rowId}
                    className="hover:bg-emerald-50/30 transition align-middle"
                  >
                    <td className="px-4 py-3 text-xs font-medium text-gray-400 whitespace-nowrap">
                      {index + 1}
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-center gap-3">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title || "Post"}
                            className="w-11 h-11 rounded-lg object-cover shrink-0 border border-gray-200"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center text-[11px] font-bold shrink-0">
                            POST
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {post.title || "Untitled"}
                          </p>
                          <p className="text-[11px] text-gray-400 truncate mt-0.5">
                            {post.createdAt
                              ? new Date(post.createdAt).toLocaleDateString(
                                  "bn-BD",
                                )
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-gray-800 text-xs sm:text-sm">
                        {post.authorName || "Anonymous"}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {post.PostId || "-"}
                      </p>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                        {post.category || "-"}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full border ${
                          post.visibility === "private"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {post.visibility || "public"}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                          statusBadgeStyle[st] ||
                          "bg-gray-100 text-gray-700 border-gray-200"
                        }`}
                      >
                        {post.status || "pending"}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() => handleView(post)}
                          className="h-8 px-3 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white disabled:opacity-50 transition"
                        >
                          View
                        </button>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() => handleDelete(post)}
                          className="h-8 px-3 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition"
                        >
                          {isRowBusy ? "..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
