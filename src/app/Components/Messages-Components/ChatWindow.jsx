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

  // ইউজার বদলালে ইনপুট খালি করে দেবে
  useEffect(() => {
    reset();
  }, [receiverId, reset]);

  if (!selectedUser) {
    return (
      <section className="flex-1 flex items-center justify-center bg-gray-50 text-sm text-gray-500 p-6">
        বাম পাশ থেকে কোনো ইউজার সিলেক্ট করে কথা শুরু করো।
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
    <section className="flex-1 flex flex-col bg-white h-full min-w-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-3 bg-white">
        {onBackMobile && (
          <button
            type="button"
            onClick={onBackMobile}
            className="md:hidden px-2 py-1 text-xs rounded-md border border-gray-300 text-gray-700 cursor-pointer"
          >
            ← Back
          </button>
        )}

        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
          {initial}
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-sm text-gray-900 truncate">
            {selectedUser.name || "Unnamed User"}
          </h3>
          <p className="text-xs text-gray-500 truncate">
            {selectedUser.email || ""}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/60">
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            পুরোনো মেসেজ লোড হচ্ছে...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">
            এখনো কোনো মেসেজ নেই। প্রথম মেসেজ পাঠাও!
          </div>
        ) : (
          messages.map((msg, idx) => {
            const senderId = String(msg.senderId?._id || msg.senderId || "");
            const isMine = senderId === String(currentUserId);
            const timeText = msg?.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString("bn-BD", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <div
                key={msg._id || idx}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                    isMine
                      ? "bg-emerald-600 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-900 rounded-bl-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  {timeText && (
                    <p
                      className={`text-[10px] mt-1 text-right ${
                        isMine ? "text-emerald-100" : "text-gray-400"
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

      {/* Input */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="p-3 border-t border-gray-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="মেসেজ লিখুন..."
          disabled={isSubmitting}
          {...register("text")}
          className="flex-1 h-10 px-3.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-emerald-500 disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={isSubmitting || !text?.trim()}
          className="h-10 px-4 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}
