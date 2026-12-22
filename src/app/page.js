import baseurl from "@/lib/axios";
import CategoryFilterFeed from "./Components/post/CategoryFilterFeed";

export const dynamic = "force-dynamic";

const homepage = async ({ searchParams }) => {
  const resolvedParams = await searchParams;
  const initialCategory = resolvedParams?.category || "all";

  let posts = [];
  try {
    const res = await baseurl.get("/api/posts");
    posts = Array.isArray(res.data?.posts)
      ? res.data.posts
      : Array.isArray(res.data)
        ? res.data
        : [];
  } catch {
    posts = [];
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h2 className="mb-4 text-2xl font-bold text-slate-900">
        Health Community
      </h2>
      <CategoryFilterFeed posts={posts} initialCategory={initialCategory} />
    </div>
  );
};

export default homepage;
