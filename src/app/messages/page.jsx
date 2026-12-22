"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "../Components/Messages-Components/ChatWindow";
import ConversationSidebar from "../Components/Messages-Components/ConversationSidebar";
import baseurl from "@/lib/axios";

export default function MessagesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const currentUserId = user?._id || user?.id;

  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConv, setLoadingConv] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState(false);

  const selectedIdRef = useRef(null);
  const selectedId = selectedUser?._id;

  useEffect(() => {
    if (!authLoading && !user) router.replace("/auth/login");
  }, [authLoading, user, router]);

  const fetchConversations = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await baseurl.get("/api/message/conversations");
      setConversations(res.data?.conversations || []);
    } catch (err) {
      console.error("fetchConversations error:", err);
    } finally {
      setLoadingConv(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const loadMessages = useCallback(async (otherId) => {
    if (!otherId) return;
    try {
      const res = await baseurl.get(`/api/message/${otherId}`);
      if (selectedIdRef.current !== otherId) return;
      setMessages(res.data?.messages || []);
    } catch (err) {
      console.error("fetchMessages error:", err);
    } finally {
      if (selectedIdRef.current === otherId) setLoadingMsg(false);
    }
  }, []);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    if (!selectedId) return;

    loadMessages(selectedId);
    const timer = setInterval(() => {
      loadMessages(selectedId);
      fetchConversations();
    }, 5000);

    return () => clearInterval(timer);
  }, [selectedId, loadMessages, fetchConversations]);

  const handleSelectUser = (otherUser) => {
    if (otherUser._id === selectedId) return;
    setMessages([]);
    setLoadingMsg(true);
    setSelectedUser(otherUser);
  };

  const handleMessageSent = () => {
    loadMessages(selectedIdRef.current);
    fetchConversations();
  };

  if (authLoading || !user) {
    return (
      <div className="h-[calc(100vh-84px)] flex items-center justify-center text-sm text-slate-500">
        লোড হচ্ছে...
      </div>
    );
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-4">
      <div className="h-[calc(100vh-104px)] min-h-[540px] flex rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
        <div
          className={`w-full md:w-80 lg:w-96 shrink-0 h-full ${
            selectedUser ? "hidden md:flex" : "flex"
          }`}
        >
          <ConversationSidebar
            conversations={conversations}
            currentUserId={currentUserId}
            selectedUserId={selectedId}
            loading={loadingConv}
            onSelectUser={handleSelectUser}
            onRefresh={fetchConversations}
          />
        </div>

        <div
          className={`flex-1 h-full min-w-0 ${
            selectedUser ? "flex" : "hidden md:flex"
          }`}
        >
          <ChatWindow
            selectedUser={selectedUser}
            currentUserId={currentUserId}
            messages={messages}
            loading={loadingMsg}
            onMessageSent={handleMessageSent}
            onBackMobile={() => setSelectedUser(null)}
          />
        </div>
      </div>
    </main>
  );
}
