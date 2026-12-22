"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import baseurl from "@/lib/axios";

export default function ConversationSidebar({
  conversations = [],
  currentUserId,
  selectedUserId,
  loading = false,
  onSelectUser,
  onRefresh,
  showAllUsers = true,
}) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const fetchAllUsers = useCallback(async () => {
    if (!showAllUsers) return;
    setLoadingUsers(true);
    try {
      // Backend-এ সাধারণ ইউজারদের লিস্ট থাকলে /messages/users বা /users ব্যবহার করো
      const res = await baseurl.get("/api/message/users");
      const list = Array.isArray(res.data?.users)
        ? res.data.users
        : Array.isArray(res.data)
          ? res.data
          : [];
      setUsers(list);
    } catch (error) {
      console.error("Fetch users error:", error);
    } finally {
      setLoadingUsers(false);
    }
  }, [showAllUsers]);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();

    // ১. আগে থেকে থাকা conversations থেকে otherUser বের করা
    const convItems = (Array.isArray(conversations) ? conversations : [])
      .map((conv) => {
        const otherUser = (conv.participants || []).find(
          (p) => String(p?._id || p?.id) !== String(currentUserId),
        );
        if (!otherUser) return null;
        return {
          key: conv._id || String(otherUser._id || otherUser.id),
          user: otherUser,
          subtitle: otherUser.email || "Conversation",
        };
      })
      .filter(Boolean);

    // ২. বাকি ইউজারদের যুক্ত করা (যাতে নতুন কারও সাথেও চ্যাট শুরু করা যায়)
    const seenIds = new Set(
      convItems.map((item) => String(item.user._id || item.user.id)),
    );

    const extraUsers = (Array.isArray(users) ? users : [])
      .filter((u) => {
        const uid = String(u?._id || u?.id || "");
        if (!uid || uid === String(currentUserId) || seenIds.has(uid)) {
          return false;
        }
        return true;
      })
      .map((u) => ({
        key: String(u._id || u.id),
        user: u,
        subtitle: u.email || "Start chat",
      }));

    const merged = [...convItems, ...extraUsers];

    if (!q) return merged;

    return merged.filter(({ user, subtitle }) => {
      return (
        (user.name || "").toLowerCase().includes(q) ||
        (user.email || "").toLowerCase().includes(q) ||
        subtitle.toLowerCase().includes(q)
      );
    });
  }, [conversations, users, currentUserId, search]);

  const isLoading = loading || loadingUsers;

  const handleRefresh = () => {
    onRefresh?.();
    fetchAllUsers();
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 shrink-0 border-r border-gray-200 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Messages</h2>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="text-xs px-2.5 py-1 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "..." : "Refresh"}
          </button>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
          className="w-full h-9 px-3 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-gray-500">
            চ্যাট লিস্ট লোড হচ্ছে...
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-500">
            কোনো ইউজার বা কনভার্সেশন পাওয়া যায়নি।
          </div>
        ) : (
          items.map(({ key, user, subtitle }) => {
            const otherId = String(user._id || user.id);
            const isActive = String(selectedUserId) === otherId;
            const initial = (user.name || user.email || "U")
              .charAt(0)
              .toUpperCase();

            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectUser?.(user)}
                className={`w-full px-4 py-3 flex items-center gap-3 text-left transition cursor-pointer ${
                  isActive ? "bg-emerald-50" : "hover:bg-gray-50"
                }`}
              >
                {user.avatar || user.image ? (
                  <img
                    src={user.avatar || user.image}
                    alt={user.name || "User"}
                    className="w-11 h-11 rounded-full object-cover shrink-0 border border-gray-200"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                    {initial}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-gray-900 truncate">
                    {user.name || "Unnamed User"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{subtitle}</p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
