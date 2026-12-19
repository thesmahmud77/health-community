"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";
import baseurl from "@/lib/axios";

// Role badge styles
const roleBadgeStyle = {
  admin: "bg-emerald-50 text-emerald-700 border-emerald-200",
  moderator: "bg-blue-50 text-blue-700 border-blue-200",
  user: "bg-slate-100 text-slate-700 border-slate-200",
  none: "bg-red-50 text-red-700 border-red-200",
};

export default function AllUserPage() {
  const router = useRouter();

  const { user, loading: isPending } = useAuth();

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const currentUserId = user?._id || user?.id;

  // States
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [removingUserId, setRemovingUserId] = useState(null);

  // Admin access verification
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

  // Fetch all users
  const fetchAllUsers = useCallback(async () => {
    try {
      setLoading(true);

      const res = await baseurl.get("/admin/all-user");

      const list = Array.isArray(res.data?.users) ? res.data.users : [];

      setUsers(list);
    } catch (error) {
      console.error("Fetch users error:", error);

      Swal.fire({
        icon: "error",
        title: "Failed to Load Users!",
        text:
          error.response?.data?.message ||
          "Unable to fetch users. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Load users after authentication
  useEffect(() => {
    if (!isPending && user && isAdmin) {
      fetchAllUsers();
    }
  }, [isPending, user, isAdmin, fetchAllUsers]);

  // Search and role filtering
  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return users.filter((item) => {
      const role = String(item.role || "user").toLowerCase();

      const matchesRole = roleFilter === "all" || role === roleFilter;

      if (!matchesRole) return false;
      if (!q) return true;

      return (
        String(item.name || "")
          .toLowerCase()
          .includes(q) ||
        String(item.email || "")
          .toLowerCase()
          .includes(q) ||
        role.includes(q)
      );
    });
  }, [users, searchTerm, roleFilter]);

  // Remove user access
  const removeAccess = async (targetUser) => {
    const userId = targetUser._id || targetUser.id;

    if (!userId) {
      return Swal.fire({
        icon: "error",
        title: "User Not Found!",
        text: "User ID could not be found.",
      });
    }

    // Prevent removing own access
    if (currentUserId && String(userId) === String(currentUserId)) {
      return Swal.fire({
        icon: "warning",
        title: "Access Denied!",
        text: "You cannot remove your own admin access.",
        confirmButtonColor: "#d97706",
      });
    }

    // Prevent removing admin account
    if (String(targetUser.role).toLowerCase() === "admin") {
      return Swal.fire({
        icon: "warning",
        title: "Admin Protected!",
        text: "Admin access cannot be removed.",
        confirmButtonColor: "#d97706",
      });
    }

    if (removingUserId !== null) return;

    // Confirmation popup
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You want to remove access for ${
        targetUser.name || targetUser.email
      }?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Remove Access!",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      focusCancel: true,
    });

    if (!result.isConfirmed) return;

    setRemovingUserId(String(userId));

    try {
      // Backend API request
      const res = await baseurl.patch(`/admin/remove-access/${userId}`);

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Unable to remove user access.");
      }

      // Update UI without reloading
      setUsers((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === String(userId)
            ? { ...item, role: "none" }
            : item,
        ),
      );

      await Swal.fire({
        icon: "success",
        title: "Access Removed!",
        text: res.data?.message || "User access successfully removed.",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Remove access error:", error);

      Swal.fire({
        icon: "error",
        title: "Failed!",
        text:
          error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setRemovingUserId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("bn-BD");
  };

  // Authentication loading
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
            All Users
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            প্ল্যাটফর্মের নিবন্ধিত ইউজারসমূহ — মোট{" "}
            <span className="font-semibold text-emerald-700">
              {filteredUsers.length.toLocaleString("bn-BD")}
            </span>{" "}
            জন
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAllUsers}
          disabled={loading}
          className="h-9 px-3.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
        >
          {loading ? "লোড হচ্ছে..." : "রিফ্রেশ"}
        </button>
      </div>

      {/* Search & Role Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="নাম, ইমেইল বা রোল দিয়ে খুঁজুন..."
          className="flex-1 h-9 px-3.5 text-xs sm:text-sm rounded-lg border border-gray-300 bg-white text-gray-800 focus:outline-none focus:border-emerald-500"
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-9 px-3 text-xs sm:text-sm rounded-lg border border-gray-300 bg-white text-gray-700 focus:outline-none focus:border-emerald-500"
        >
          <option value="all">সব রোল</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="user">User</option>
          <option value="none">No Access</option>
        </select>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="py-14 text-center text-sm text-gray-500 border border-gray-100 rounded-xl">
          সব ইউজার লোড হচ্ছে...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-xl p-10 text-center text-sm text-gray-500">
          কোনো ইউজার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="max-h-[450px] overflow-auto border border-gray-200 rounded-xl shadow-2xs">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            {/* Table Header */}
            <thead className="bg-gray-50 sticky top-0 z-10 text-left text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredUsers.map((item, index) => {
                const userId = item._id || item.id;

                const rowKey = userId || item.email || index;

                const roleKey = String(item.role || "user").toLowerCase();

                const initial = (item.name || item.email || "U")
                  .charAt(0)
                  .toUpperCase();

                const isSelf =
                  currentUserId && String(userId) === String(currentUserId);

                const isRemoving = removingUserId === String(userId);

                const isDisabled =
                  removingUserId !== null ||
                  roleKey === "none" ||
                  roleKey === "admin" ||
                  isSelf;

                return (
                  <tr
                    key={rowKey}
                    className="hover:bg-emerald-50/30 transition align-middle"
                  >
                    {/* Serial */}
                    <td className="px-4 py-3 text-xs font-medium text-gray-400 whitespace-nowrap">
                      {index + 1}
                    </td>

                    {/* User */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || "User"}
                            className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">
                            {initial}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {item.name || "Unnamed User"}
                          </p>

                          <p className="text-[11px] text-gray-400">
                            {item.isEmailVerified || item.emailVerified
                              ? "Verified"
                              : "Unverified"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-4 py-3 whitespace-nowrap text-xs sm:text-sm text-gray-700">
                      {item.email || "-"}
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                          roleBadgeStyle[roleKey] || roleBadgeStyle.user
                        }`}
                      >
                        {item.role || "user"}
                      </span>
                    </td>

                    {/* Joined Date */}
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                      {formatDate(item.createdAt)}
                    </td>

                    {/* Action */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isDisabled}
                        className="h-8 px-3 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer transition"
                        onClick={() => removeAccess(item)}
                      >
                        {isRemoving
                          ? "Removing..."
                          : roleKey === "none"
                            ? "Removed"
                            : isSelf
                              ? "Your Account"
                              : roleKey === "admin"
                                ? "Admin Protected"
                                : "Remove Access"}
                      </button>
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
