import postapi from "./api/all-apis/post-api";
import CategoryFilterFeed from "./Components/post/CategoryFilterFeed";

const homepage = async ({ searchParams }) => {
  const postdata = await postapi();
  const posts = Array.isArray(postdata) ? postdata : [];
  const params = await searchParams;
  const initialCategory = params?.category || "সব";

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
