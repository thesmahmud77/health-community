import baseurl from "@/lib/axios";

const testApi = async () => {
  try {
    const res = await baseurl.get("/api/posts");
    const postdata = res?.data?.posts ?? [];
    return postdata;
  } catch (error) {
    console.error("Failed to fetch Test Api:", error);
    return [];
  }
};

export default testApi;
