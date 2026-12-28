"use client";

import { useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import baseurl from "@/lib/axios";

export async function uploadToImgbb(file) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await axios.post(
    `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_KEY}`,
    formData,
  );
  return res.data.data.url;
}

export default function ChangeAvatarButton({
  userId,
  endpoint = "/api/user/avatar",
  onAvatarUpdated,
}) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLoading(true);
    try {
      const url = await uploadToImgbb(file);

      // Client-side PATCH API call
      const res = await baseurl.patch(endpoint, {
        avatar: url,
        ...(userId ? { userId } : {}),
      });

      const updatedAvatar = res?.data?.data?.avatar || res?.data?.avatar || url;
      onAvatarUpdated?.(updatedAvatar);

      Swal.fire({
        icon: "success",
        title: "প্রোফাইল ছবি আপডেট হয়েছে",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "আপলোড ব্যর্থ",
        text: err.response?.data?.message || err.message || "সমস্যা হয়েছে",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
      >
        {loading ? "আপলোড হচ্ছে..." : "ছবি পরিবর্তন"}
      </button>
    </>
  );
}
