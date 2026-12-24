"use client";

import { useCallback, useEffect, useState } from "react";
import baseurl from "@/lib/axios";

function Avatar({ user, active = false, onDark = false }) {
  const ring = onDark
    ? "border-white/80 ring-2 ring-white/25"
    : active
      ? "border-emerald-500 ring-2 ring-emerald-500/25"
      : "border-slate-200";

  return user.avatar ? (
    <img
      src={user.avatar}
      alt={user.name || "User"}
      className={`h-11 w-11 shrink-0 rounded-full border object-cover transition ${ring}`}
    />
  ) : (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition ${
        onDark
          ? "border-white/30 bg-white text-emerald-700"
          : active
            ? "border-emerald-600 bg-emerald-600 text-white"
            : "border-emerald-200/70 bg-emerald-50 text-emerald-700"
      }`}
    >
      {(user.name || "U").charAt(0).toUpperCase()}
    </span>
  );
}

export default function ConversationSidebar({
  conversations = [],
  currentUserId,
  selectedUserId,
  loading = false,
  onSelectUser,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const fetchAllUsers = useCallback(async () => {
    try {
      const res = await baseurl.get("/api/message/message-user");
      setUsers(res.data?.users || []);
    } catch (error) {
      console.error("Fetch users error:", error);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  const q = search.trim().toLowerCase();
  const matches = (u) => (u.name || "").toLowerCase().includes(q);
  const isMe = (u) => String(u._id) === String(currentUserId);

  const allUsers = users.filter((u) => !isMe(u) && matches(u));

  const chatItems = conversations
    .map((c) => {
      const other = c.participants?.find((p) => p?._id && !isMe(p));
      if (!other || !matches(other)) return null;
      return {
        conversationId: c._id,
        user: other,
        lastMessage: c.lastMessage?.text || c.lastMessage || "",
      };
    })
    .filter(Boolean);

  const handleRefresh = () => {
    onRefresh?.();
    fetchAllUsers();
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-emerald-900/10 bg-white">
      {/* Emerald Brand Header (Login Left Panel Style) */}
      <div className="space-y-3.5 bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 p-4 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 shadow-2xs">
              MediCare
            </span>
            <div>
              <h2 className="text-sm font-bold leading-tight">Messages</h2>
              <p className="text-[11px] text-emerald-100/90">
                {chatItems.length}টি সক্রিয় চ্যাট
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="cursor-pointer rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/25 active:scale-[0.98]"
          >
            Refresh
          </button>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম দিয়ে খুঁজুন..."
          className="h-10 w-full rounded-xl border border-white/20 bg-white/95 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-white focus:bg-white focus:outline-none"
        />

        {/* Quick Contacts Strip */}
        <div className="space-y-1.5 pt-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100/85">
            সব সদস্য
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {loadingUsers ? (
              <div className="flex gap-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex w-14 shrink-0 animate-pulse flex-col items-center gap-1.5"
                  >
                    <div className="h-11 w-11 rounded-full bg-white/25" />
                    <div className="h-2.5 w-11 rounded bg-white/20" />
                  </div>
                ))}
              </div>
            ) : allUsers.length === 0 ? (
              <p className="py-2 text-xs text-emerald-100/80">
                কেউ পাওয়া যায়নি
              </p>
            ) : (
              allUsers.map((u) => {
                const isSelected = String(selectedUserId) === String(u._id);
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => onSelectUser?.(u)}
                    title={u.name}
                    className={`flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 transition ${
                      isSelected
                        ? "bg-white/20 ring-1 ring-white/50"
                        : "hover:bg-white/10"
                    }`}
                  >
                    <Avatar user={u} active={isSelected} onDark={isSelected} />
                    <span className="w-full truncate text-center text-[11px] font-medium text-white">
                      {u.name}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto bg-white">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex animate-pulse items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-2/3 rounded bg-slate-200" />
                  <div className="h-2.5 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : chatItems.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-lg text-emerald-700">
              💬
            </div>
            <p className="text-sm font-semibold text-slate-800">
              কোনো চ্যাট নেই
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              উপরের তালিকা থেকে একজনকে বেছে কথা শুরু করুন।
            </p>
          </div>
        ) : (
          chatItems.map(({ conversationId, user: u, lastMessage }) => {
            const isSelected = String(selectedUserId) === String(u._id);
            return (
              <button
                key={conversationId || u._id}
                type="button"
                onClick={() => onSelectUser?.(u)}
                className={`relative flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition ${
                  isSelected ? "bg-emerald-50/90" : "hover:bg-slate-50"
                }`}
              >
                {isSelected && (
                  <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-emerald-600" />
                )}

                <Avatar user={u} active={isSelected} />

                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-bold ${
                      isSelected ? "text-emerald-950" : "text-slate-900"
                    }`}
                  >
                    {u.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {typeof lastMessage === "string" && lastMessage
                      ? lastMessage
                      : u.email || "কথোপকথন শুরু করুন"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
