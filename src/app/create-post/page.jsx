"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Swal from "sweetalert2";
import baseurl from "@/lib/axios";
import { authClient } from "@/lib/auth-client";

// বাড়তি স্বাস্থ্য-তথ্যগুলো সুন্দরভাবে body-এর সাথে গুছিয়ে নেওয়া
const buildPostBody = (data) => {
  const extras = [];
  if (data.homeRemedies?.trim()) {
    extras.push(`🌿 ঘরোয়া উপায় / প্রাকৃতিক খাবার: ${data.homeRemedies.trim()}`);
  }
  if (data.doctorInfo?.trim()) {
    extras.push(`🩺 ডাক্তার / ক্লিনিকের তথ্য: ${data.doctorInfo.trim()}`);
  }
  if (data.testsAndTips?.trim()) {
    extras.push(`🧪 করানো টেস্ট ও টিপস: ${data.testsAndTips.trim()}`);
  }

  const mainBody = data.body.trim();
  if (extras.length === 0) return mainBody;

  return `${mainBody}\n\n---\n${extras.join("\n")}`;
};

export default function CreatePostForm() {
  const { data: session, isPending } = authClient.useSession();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      authorId: "",
      authorName: "",
      postType: "experience",
      visibility: "public",
      category: "",
      title: "",
      homeRemedies: "",
      doctorInfo: "",
      testsAndTips: "",
      body: "",
    },
  });

  const selectedFile = watch("image")?.[0];

  useEffect(() => {
    if (session?.user) {
      setValue("authorId", session.user.id || "");
      setValue("authorName", session.user.name || "");
    }
  }, [session, setValue]);

  useEffect(() => {
    const getCategory = async () => {
      try {
        const response = await baseurl.get("/category");
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        setCategories(list);
      } catch (error) {
        console.error("Failed to fetch category:", error);
      }
    };
    getCategory();
  }, []);

  const onSubmit = async (data) => {
    if (!session?.user) {
      await Swal.fire({
        icon: "warning",
        title: "লগইন প্রয়োজন",
        text: "পোস্ট তৈরি করতে আগে আপনার অ্যাকাউন্টে লগইন করুন।",
        confirmButtonColor: "#059669",
      });
      return;
    }

    setLoading(true);

    try {
      let imageUrl = "";

      if (data.image?.[0]) {
        const formData = new FormData();
        formData.append("image", data.image[0]);

        const imgRes = await axios.post(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_KEY}`,
          formData,
        );
        imageUrl = imgRes.data.data.url;
      }

      const postPayload = {
        PostId: `post_${Date.now()}`,
        authorId: session.user.id,
        authorEmail: session.user.email || "",
        authorName: session.user.name || "",
        visibility: data.visibility || "public",
        postType: data.postType,
        category: data.category,
        title: data.title,
        body: buildPostBody(data),
        image: imageUrl,
      };

      const res = await baseurl.post("/create-post", postPayload);
      const createdStatus = res.data?.data?.status || "pending";

      await Swal.fire({
        icon: "success",
        title: res.data?.message || "পোস্ট সফলভাবে তৈরি হয়েছে",
        text: `বর্তমান স্ট্যাটাস: ${createdStatus}`,
        confirmButtonColor: "#059669",
      });

      reset({
        authorId: session.user.id || "",
        authorName: session.user.name || "",
        postType: "experience",
        visibility: "public",
        category: "",
        title: "",
        homeRemedies: "",
        doctorInfo: "",
        testsAndTips: "",
        body: "",
        image: null,
      });
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "পোস্ট তৈরি করতে সমস্যা হয়েছে";

      await Swal.fire({
        icon: "error",
        title: "দুঃখিত! পোস্ট তৈরি হয়নি",
        text: errMsg,
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#f4faf7] py-10 px-4">
      <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 px-6 py-5 text-white">
          <h1 className="text-xl sm:text-2xl font-bold">
            অভিজ্ঞতা ও স্বাস্থ্য পরামর্শ শেয়ার করুন
          </h1>
          <p className="text-sm text-emerald-100 mt-1">
            সঠিক ক্যাটাগরি ও তথ্য দিয়ে কমিউনিটিতে নতুন পোস্ট যুক্ত করুন
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 sm:p-8 space-y-5"
        >
          {/* Read-only Author ID & Author Name from Session */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4">
            <div>
              <label className="block text-sm font-medium text-emerald-950 mb-1">
                Author ID (Read-only)
              </label>
              <input
                type="text"
                readOnly
                value={
                  isPending ? "Loading..." : session?.user?.id || "anonymous"
                }
                {...register("authorId")}
                placeholder="লগইন করলে অটো আসবে"
                className="w-full rounded-lg border border-emerald-200 bg-zinc-100 px-3.5 py-2.5 text-sm text-zinc-700 cursor-not-allowed outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-emerald-950 mb-1">
                Author Name (Read-only)
              </label>
              <input
                type="text"
                readOnly
                value={
                  isPending ? "Loading..." : session?.user?.name || "anonymous"
                }
                {...register("authorName")}
                placeholder="লগইন করলে অটো আসবে"
                className="w-full rounded-lg border border-emerald-200 bg-zinc-100 px-3.5 py-2.5 text-sm text-zinc-700 cursor-not-allowed outline-none"
              />
            </div>
          </div>

          {/* Post Type & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                পোস্টের ধরন (Post Type)
              </label>
              <select
                {...register("postType")}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="experience">অভিজ্ঞতা (experience)</option>
                <option value="question">প্রশ্ন (question)</option>
                <option value="help_request">
                  সাহায্যের অনুরোধ (help_request)
                </option>
                <option value="help_offer">
                  সাহায্যের প্রস্তাব (help_offer)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                ক্যাটাগরি (Category) *
              </label>
              <select
                {...register("category", {
                  required: "ক্যাটাগরি নির্বাচন করুন",
                })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">ক্যাটাগরি নির্বাচন করুন</option>
                {categories.map((cat) => (
                  <option key={cat._id || cat.category} value={cat.category}>
                    {cat.category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          {/* Visibility & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                শিরোনাম (Title) *
              </label>
              <input
                {...register("title", { required: "শিরোনাম লেখা আবশ্যক" })}
                placeholder="যেমন: কীভাবে সুগার নিয়ন্ত্রণে এলো"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
              {errors.title && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                ভিজিবিলিটি
              </label>
              <select
                {...register("visibility")}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          {/* Extra Health Fields (Optional) */}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              অতিরিক্ত স্বাস্থ্য তথ্য (ঐচ্ছিক)
            </p>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                ঘরোয়া উপায় / প্রাকৃতিক খাবার
              </label>
              <input
                {...register("homeRemedies")}
                placeholder="যেমন: মেথি, হাঁটা, লেবু-পানি"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                  ডাক্তার / ক্লিনিকের তথ্য
                </label>
                <input
                  {...register("doctorInfo")}
                  placeholder="নাম, বিশেষত্ব, হাসপাতাল"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                  করানো টেস্ট ও টিপস
                </label>
                <input
                  {...register("testsAndTips")}
                  placeholder="যেমন: HbA1c, ফাস্টিং লাগে"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* Body */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">
              অভিজ্ঞতার বিবরণ / বিস্তারিত (Body) *
            </label>
            <textarea
              {...register("body", { required: "বিস্তারিত বিবরণ আবশ্যক" })}
              placeholder="আপনার স্বাস্থ্য অভিজ্ঞতা, লক্ষণ বা পরামর্শ বিস্তারিত লিখুন..."
              rows={5}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            />
            {errors.body && (
              <p className="text-xs text-red-600 mt-1">{errors.body.message}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">
              ছবি সংযুক্ত করুন (ঐচ্ছিক)
            </label>
            <input
              type="file"
              accept="image/*"
              {...register("image")}
              className="block w-full rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-3.5 py-2.5 text-sm text-zinc-700 file:mr-4 file:rounded-md file:border-0 file:bg-emerald-600 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-700"
            />
            {selectedFile && (
              <p className="text-xs text-emerald-700 mt-1.5">
                নির্বাচিত ছবি: {selectedFile.name}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() =>
                reset({
                  authorId: session?.user?.id || "",
                  authorName: session?.user?.name || "",
                  postType: "experience",
                  visibility: "public",
                  category: "",
                  title: "",
                  homeRemedies: "",
                  doctorInfo: "",
                  testsAndTips: "",
                  body: "",
                  image: null,
                })
              }
              disabled={loading}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              রিসেট
            </button>

            <button
              type="submit"
              disabled={loading || isPending}
              className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "সাবমিট হচ্ছে..." : "পোস্ট প্রকাশ করুন"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
