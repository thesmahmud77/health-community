"use client";

import baseurl from "@/lib/axios";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";

export default function ChatWindow({
  selectedUser,
  currentUserId,
  messages = [],
  loading = false,
  onMessageSent,
  onBackMobile,
}) {
  const bottomRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm({ defaultValues: { text: "" } });

  const text = watch("text");
  const receiverId = selectedUser?._id || selectedUser?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, receiverId]);

  useEffect(() => {
    reset();
  }, [receiverId, reset]);

  if (!selectedUser) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center bg-white p-8 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-2xl text-emerald-700">
          🩺
        </div>
        <h3 className="text-lg font-bold text-slate-900">কথোপকথন শুরু করুন</h3>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
          বাম পাশ থেকে কোনো সদস্য সিলেক্ট করে পরামর্শ বা মেসেজ পাঠান।
        </p>
      </section>
    );
  }

  const onSubmit = async (data) => {
    const trimmed = data.text.trim();
    if (!trimmed || !receiverId) return;

    try {
      const res = await baseurl.post(`/api/message/${receiverId}`, {
        text: trimmed,
      });
      reset();
      onMessageSent?.(res.data?.message);
    } catch (error) {
      console.error("Send message failed:", error);
    }
  };

  const initial = (selectedUser.name || selectedUser.email || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 bg-white px-5 py-3.5">
        {onBackMobile && (
          <button
            type="button"
            onClick={onBackMobile}
            className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            ← Back
          </button>
        )}

        {selectedUser.avatar ? (
          <img
            src={selectedUser.avatar}
            alt={selectedUser.name || "User"}
            className="h-10 w-10 shrink-0 rounded-full border border-emerald-200 object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
            {initial}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold text-slate-900">
              {selectedUser.name || "Unnamed User"}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active
            </span>
          </div>
          <p className="truncate text-xs text-slate-500">
            {selectedUser.email || ""}
          </p>
        </div>
      </div>

      {/* Messages Canvas */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-emerald-50/25 px-5 py-5">
        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-12 w-48 animate-pulse rounded-2xl bg-slate-200/80" />
            <div className="ml-auto h-12 w-56 animate-pulse rounded-2xl bg-emerald-100" />
            <div className="h-12 w-40 animate-pulse rounded-2xl bg-slate-200/80" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center py-12">
            <p className="rounded-full border border-emerald-200/80 bg-white px-4 py-1.5 text-xs font-medium text-slate-500 shadow-2xs">
              এখনো কোনো মেসেজ নেই। প্রথম মেসেজ পাঠান!
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const senderId = String(msg.senderId?._id || msg.senderId || "");
            const isMine = senderId === String(currentUserId);
            const prevSenderId =
              idx > 0
                ? String(
                    messages[idx - 1].senderId?._id ||
                      messages[idx - 1].senderId ||
                      "",
                  )
                : "";
            const isGrouped = prevSenderId === senderId;

            const timeText = msg?.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString("bn-BD", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <div
                key={msg._id || idx}
                className={`flex ${isMine ? "justify-end" : "justify-start"} ${
                  isGrouped ? "mt-1" : "mt-3"
                }`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[65%] ${
                    isMine
                      ? "rounded-br-md bg-emerald-600 text-white shadow-xs"
                      : "rounded-bl-md border border-slate-200/80 bg-white text-slate-900 shadow-2xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  {timeText && (
                    <p
                      className={`mt-1 text-right text-[10px] ${
                        isMine ? "text-emerald-100/90" : "text-slate-400"
                      }`}
                    >
                      {timeText}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer (Login Input Style) */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-t border-slate-100 bg-white p-4"
      >
        <div className="flex items-center gap-2.5">
          <input
            type="text"
            placeholder="মেসেজ লিখুন..."
            disabled={isSubmitting}
            {...register("text")}
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-100/70 px-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isSubmitting || !text?.trim()}
            className="h-11 shrink-0 cursor-pointer rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </section>
  );
}
