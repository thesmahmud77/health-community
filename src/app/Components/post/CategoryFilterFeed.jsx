"use client";
import { useState } from "react";
import PostCard from "./post-card";

const CategoryFilterFeed = ({ posts = [], initialCategory = "সব" }) => {
  const [selected, setSelected] = useState(
    initialCategory === "all" ? "সব" : initialCategory,
  );

  const categories = [
    "সব",
    ...new Set(posts.map((p) => p?.category).filter(Boolean)),
  ];

  const filteredPosts =
    selected === "সব" ? posts : posts.filter((p) => p?.category === selected);

  return (
    <div>
      {/* এক লাইনে হরাইজন্টাল স্ক্রলার ক্যাটাগরি বার */}
      <div className="mb-6 overflow-x-auto whitespace-nowrap pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`mr-2 inline-block shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition last:mr-0 ${
              selected === cat
                ? "bg-emerald-600 text-white shadow-sm"
                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ফিল্টার করা পোস্ট */}
      <div className="space-y-4">
        {filteredPosts.map((post, index) => (
          <PostCard post={post} key={post?._id || index} />
        ))}
      </div>
    </div>
  );
};

export default CategoryFilterFeed;
