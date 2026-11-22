import baseurl from "@/lib/axios";

const postapi = async () => {
  try {
    const res = await baseurl.get("/posts");
    const postdata = res?.data?.posts ?? [];
    return postdata;
  } catch (error) {
    console.error("Failed to fetch posts:", error);
    return [];
  }
};

export default postapi;
