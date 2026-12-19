import baseurl from "@/lib/axios";
import TestGuide from "../Components/testGuideFeed/TestGuide";

const testapi = async () => {
  try {
    const res = await baseurl.get("/api/test");
    return Array.isArray(res.data?.tests) ? res.data.tests : [];
  } catch (error) {
    console.error("Failed to fetch test data:", error);
    return [];
  }
};

const TestGuidelinesPage = async ({ searchParams }) => {
  const tests = await testapi();
  const params = await searchParams;
  const initialCategory = params?.category || "all";

  // ব্যাকগ্রাউন্ড layout থেকেই আসবে, তাই এখানে আলাদা bg দেওয়া হয়নি
  return <TestGuide tests={tests} initialCategory={initialCategory} />;
};

export default TestGuidelinesPage;
