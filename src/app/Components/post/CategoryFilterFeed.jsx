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
    <div className="w-full min-w-0">
      {/* w-0 min-w-full: লম্বা ক্যাটাগরি সারি যেন পেজকে চওড়া না করে */}
      <div className="mb-4 flex w-0 min-w-full gap-2 overflow-x-auto pb-2 sm:mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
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
      <div className="grid grid-cols-1 gap-3 sm:gap-4">
        {filteredPosts.map((post, index) => (
          <PostCard post={post} key={post?._id || index} />
        ))}
      </div>
    </div>
  );
};

export default CategoryFilterFeed;
