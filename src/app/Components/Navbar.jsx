"use client";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Swal from "sweetalert2";

// private: true মানে শুধু লগইন করা ইউজার দেখতে পাবে
const navLinks = [
  { href: "/", label: "হোম" },
  { href: "/prescriptions", label: "আমার মেডিসিন", private: true },
  { href: "/create-post", label: "অভিজ্ঞতা শেয়ার", private: true },
  { href: "/todo-in-pregnancy", label: "গর্ভাবস্থা-করনীয়" },
  { href: "/test-guidelines", label: "টেস্ট গাইড" },
  { href: "/messages", label: "মেসেজ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  // কাস্টম অথ কনটেক্সট
  const { user, loading: isPending, logout } = useAuth();

  // রোল অ্যাডমিন কি না তা যাচাই (isPending অবস্থায় false থাকবে, তাই জাম্প বা ফ্ল্যাশ করবে না)
  const isAdmin = !isPending && user?.role?.toLowerCase() === "admin";

  // প্রাইভেট লিংক শুধু লগইন করা ইউজারের জন্য
  const visibleLinks = navLinks.filter((link) => !link.private || user);

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  const linkClass = (href) =>
    `px-4 py-2 rounded-full text-sm font-medium transition ${
      isActive(href)
        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
        : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
    }`;

  const authBtnClass = (href) =>
    `px-4 py-2 rounded-lg text-sm font-medium border transition ${
      isActive(href)
        ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
        : "text-emerald-600 border-emerald-600 hover:bg-emerald-50"
    }`;

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: "warning",
      title: "আপনি কি লগআউট করতে চান?",
      text: "লগআউট করলে এই ডিভাইস থেকে আপনার সেশন শেষ হয়ে যাবে।",
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, লগআউট",
      cancelButtonText: "না",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await logout();
      await Swal.fire({
        icon: "success",
        title: "লগআউট সফল!",
        text: "আপনি সফলভাবে লগআউট করেছেন।",
        timer: 1500,
        showConfirmButton: false,
      });
      router.replace("/auth/login");
      router.refresh();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "লগআউট ব্যর্থ হয়েছে",
        text:
          err?.response?.data?.message ||
          err?.message ||
          "কোথাও কোনো সমস্যা হয়েছে।",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="h-1 bg-gradient-to-r from-emerald-600 via-emerald-400 to-blue-400"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* লোগো */}
          <Link href="/" className="flex-shrink-0 flex items-center space-x-2">
            <span className="bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl font-bold text-lg shadow-md shadow-emerald-700/30">
              MediCare
            </span>
            <span className="text-lg font-semibold tracking-wide text-emerald-700">
              Bangladesh
            </span>
          </Link>

          {/* নেভ লিংক + শুধুমাত্র অ্যাডমিনের জন্য ড্যাশবোর্ড লিংক */}
          <div className="hidden md:flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-full p-1">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}

            {isAdmin && (
              <Link
                href="/dashboard"
                aria-current={isActive("/dashboard") ? "page" : undefined}
                className={linkClass("/dashboard")}
              >
                ড্যাশবোর্ড
              </Link>
            )}
          </div>

          {/* ডানপাশ: লগইন/রেজিস্টার অথবা প্রোফাইল + লগআউট */}
          <div className="flex items-center space-x-3">
            {isPending ? (
              <div className="w-24 h-9 rounded-lg bg-gray-100 animate-pulse"></div>
            ) : user ? (
              <>
                <Link
                  href="/profile"
                  title={user.name}
                  className="flex-shrink-0"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Profile"}
                      className="w-10 h-10 rounded-full object-cover border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold border-2 border-emerald-600 hover:ring-4 hover:ring-emerald-100 transition">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                </Link>

                <button
                  onClick={handleLogout}
                  type="button"
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition cursor-pointer"
                >
                  লগআউট
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  aria-current={isActive("/auth/login") ? "page" : undefined}
                  className={authBtnClass("/auth/login")}
                >
                  লগইন
                </Link>
                <Link
                  href="/auth/register"
                  aria-current={isActive("/auth/register") ? "page" : undefined}
                  className={authBtnClass("/auth/register")}
                >
                  রেজিস্ট্রেশন
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
