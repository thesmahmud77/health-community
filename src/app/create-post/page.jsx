"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Swal from "sweetalert2";
import baseurl from "@/lib/axios";
import { authClient } from "@/lib/auth-client";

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

  // নতুন ক্যাটাগরি যুক্ত করার স্টেট
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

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

  const fetchCategories = async () => {
    try {
      const response = await baseurl.get("/category");
      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setCategories(list);
      return list;
    } catch (error) {
      console.error("Failed to fetch category:", error);
      return [];
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // নতুন ক্যাটাগরি সেভ করার ফাংশন
  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      await Swal.fire({
        icon: "warning",
        title: "ক্যাটাগরির নাম লিখুন",
        text: "নতুন ক্যাটাগরি যুক্ত করতে নাম দেওয়া আবশ্যক।",
        confirmButtonColor: "#059669",
      });
      return;
    }

    // বিদ্যমান ক্যাটাগরির সাথে মিললে তা-ই সিলেক্ট করে দেওয়া
    const existing = categories.find(
      (item) => item.category?.toLowerCase() === trimmed.toLowerCase(),
    );
    if (existing) {
      setValue("category", existing.category, { shouldValidate: true });
      setNewCategoryName("");
      setShowNewCategory(false);
      return;
    }

    setAddingCategory(true);
    try {
      const res = await baseurl.post("/category", { category: trimmed });
      const created =
        res.data?.data && typeof res.data.data === "object"
          ? res.data.data
          : { _id: Date.now().toString(), category: trimmed };

      setCategories((prev) => {
        const exists = prev.some(
          (c) => c.category?.toLowerCase() === created.category?.toLowerCase(),
        );
        return exists ? prev : [...prev, created];
      });

      setValue("category", created.category || trimmed, {
        shouldValidate: true,
      });
      setNewCategoryName("");
      setShowNewCategory(false);

      await Swal.fire({
        icon: "success",
        title: "ক্যাটাগরি যুক্ত হয়েছে",
        text: `"${created.category || trimmed}" ক্যাটাগরি সিলেক্ট করা হয়েছে।`,
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "ক্যাটাগরি যুক্ত করতে সমস্যা হয়েছে";

      await Swal.fire({
        icon: "error",
        title: "দুঃখিত!",
        text: errMsg,
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setAddingCategory(false);
    }
  };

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
      setShowNewCategory(false);
      setNewCategoryName("");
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
    <section className="min-h-screen bg-[#f4faf7] py-6 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto rounded-xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
        {/* Compact Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold leading-snug">
              অভিজ্ঞতা ও স্বাস্থ্য পরামর্শ শেয়ার করুন
            </h1>
            <p className="text-xs text-emerald-100 mt-0.5">
              সঠিক ক্যাটাগরি ও তথ্য দিয়ে কমিউনিটিতে নতুন পোস্ট যুক্ত করুন
            </p>
          </div>
          <span className="hidden sm:inline-block text-xs bg-white/15 px-2.5 py-1 rounded-full shrink-0">
            {isPending ? "..." : session?.user?.name || "Guest"}
          </span>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-4 sm:p-6 space-y-4"
        >
          {/* Post Type & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                পোস্টের ধরন
              </label>
              <select
                {...register("postType")}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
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
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-zinc-700">
                  ক্যাটাগরি *
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewCategory((prev) => !prev)}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  {showNewCategory ? "বাতিল" : "+ নতুন ক্যাটাগরি"}
                </button>
              </div>

              <select
                {...register("category", {
                  required: "ক্যাটাগরি নির্বাচন করুন",
                })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="">ক্যাটাগরি নির্বাচন করুন</option>
                {categories.map((cat) => (
                  <option key={cat._id || cat.category} value={cat.category}>
                    {cat.category}
                  </option>
                ))}
              </select>

              {showNewCategory && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="নতুন ক্যাটাগরির নাম"
                    className="flex-1 rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-1.5 text-xs sm:text-sm text-zinc-900 outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    disabled={addingCategory}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 shrink-0"
                  >
                    {addingCategory ? "যোগ হচ্ছে..." : "যোগ করুন"}
                  </button>
                </div>
              )}

              {errors.category && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          {/* Title & Visibility */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                শিরোনাম *
              </label>
              <input
                {...register("title", { required: "শিরোনাম লেখা আবশ্যক" })}
                placeholder="যেমন: কীভাবে সুগার নিয়ন্ত্রণে এলো"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
              {errors.title && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                ভিজিবিলিটি
              </label>
              <select
                {...register("visibility")}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          {/* Extra Health Fields (Compact) */}
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3.5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
              অতিরিক্ত স্বাস্থ্য তথ্য (ঐচ্ছিক)
            </p>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                ঘরোয়া উপায় / প্রাকৃতিক খাবার
              </label>
              <input
                {...register("homeRemedies")}
                placeholder="যেমন: মেথি, হাঁটা, লেবু-পানি"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  ডাক্তার / ক্লিনিকের তথ্য
                </label>
                <input
                  {...register("doctorInfo")}
                  placeholder="নাম, বিশেষত্ব, হাসপাতাল"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  করানো টেস্ট ও টিপস
                </label>
                <input
                  {...register("testsAndTips")}
                  placeholder="যেমন: HbA1c, ফাস্টিং লাগে"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* Body */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              অভিজ্ঞতার বিবরণ / বিস্তারিত *
            </label>
            <textarea
              {...register("body", { required: "বিস্তারিত বিবরণ আবশ্যক" })}
              placeholder="আপনার স্বাস্থ্য অভিজ্ঞতা, লক্ষণ বা পরামর্শ বিস্তারিত লিখুন..."
              rows={4}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            />
            {errors.body && (
              <p className="text-xs text-red-600 mt-1">{errors.body.message}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              ছবি সংযুক্ত করুন (ঐচ্ছিক)
            </label>
            <input
              type="file"
              accept="image/*"
              {...register("image")}
              className="block w-full rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-3 py-1.5 text-xs sm:text-sm text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-700"
            />
            {selectedFile && (
              <p className="text-xs text-emerald-700 mt-1">
                নির্বাচিত ছবি: {selectedFile.name}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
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
                });
                setShowNewCategory(false);
                setNewCategoryName("");
              }}
              disabled={loading}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              রিসেট
            </button>

            <button
              type="submit"
              disabled={loading || isPending}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "সাবমিট হচ্ছে..." : "পোস্ট প্রকাশ করুন"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
