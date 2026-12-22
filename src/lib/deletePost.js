import Swal from "sweetalert2";
import baseurl from "@/lib/axios";

/**
 * Post object বা postId নিয়ে SweetAlert confirmation-এর পর Delete API কল করে।
 * @param {object|string} postOrId - post object ({ _id, PostId, title }) বা সরাসরি id
 * @param {object} options - { endpoint?: string, titleText?: string, onSuccess?: (id) => void }
 */
export async function deletePostWithConfirm(postOrId, options = {}) {
  const isObj = typeof postOrId === "object" && postOrId !== null;
  const postId = isObj ? postOrId._id || postOrId.PostId : postOrId;
  const postTitle = isObj
    ? postOrId.title || postId
    : options.titleText || postId;

  if (!postId) {
    return { deleted: false, id: null, error: "Post ID পাওয়া যায়নি" };
  }

  const confirm = await Swal.fire({
    icon: "warning",
    title: "পোস্টটি ডিলিট করবেন?",
    text: postTitle,
    showCancelButton: true,
    confirmButtonText: "হ্যাঁ, ডিলিট",
    cancelButtonText: "না",
    confirmButtonColor: "#dc2626",
    reverseButtons: true,
  });

  if (!confirm.isConfirmed) {
    return { deleted: false, id: postId, cancelled: true };
  }

  // ডিফল্ট endpoint; প্রয়োজনে profile বা admin অনুযায়ী override করতে পারবে
  const endpoint = options.endpoint || `/api/posts/${postId}`;

  try {
    await baseurl.delete(endpoint);
    options.onSuccess?.(postId);

    await Swal.fire({
      icon: "success",
      title: "পোস্ট ডিলিট হয়েছে",
      timer: 1200,
      showConfirmButton: false,
    });

    return { deleted: true, id: postId };
  } catch (error) {
    const message = error?.response?.data?.message || "পোস্ট ডিলিট করা যায়নি";

    await Swal.fire({
      icon: "error",
      title: "ডিলিট ব্যর্থ হয়েছে",
      text: message,
      confirmButtonColor: "#dc2626",
    });

    return { deleted: false, id: postId, error: message };
  }
}
