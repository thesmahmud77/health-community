"use client";

import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import baseurl from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import AddMedicineModal from "../Components/Medicine/AddMedicineModal";

function formatShortDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PrescriptionPage() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    baseurl
      .get("/api/prescription")
      .then((res) => setMedicines(res.data?.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const activeCount = useMemo(() => {
    const now = new Date();
    return medicines.filter((m) => !m.endDate || new Date(m.endDate) >= now)
      .length;
  }, [medicines]);

  const handleDelete = async (med) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "মুছে ফেলবেন?",
      text: med.medicineName,
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, মুছুন",
      cancelButtonText: "বাতিল",
      confirmButtonColor: "#dc2626",
    });
    if (!isConfirmed) return;

    try {
      await baseurl.delete(`/api/prescription/${med._id}`);
      setMedicines((prev) => prev.filter((m) => m._id !== med._id));
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "মুছে ফেলা যায়নি" });
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-white to-orange-50/40 p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              আমার ওষুধ
            </h1>
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
              মোট {medicines.length}টি
            </span>
            {medicines.length > 0 && (
              <span className="rounded-full bg-orange-100 px-3 py-0.5 text-xs font-semibold text-orange-700">
                চলমান {activeCount}টি
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            প্রেসক্রিপশন অনুযায়ী ওষুধের সময়সূচি, ডাক্তার ও পরামর্শ এক জায়গায়
            দেখুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-[0.99]"
        >
          <span className="text-base leading-none">+</span>
          Add Medicine
        </button>
      </div>

      {/* States */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-5 w-2/5 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-1/4 rounded bg-orange-100" />
              <div className="mt-4 space-y-2">
                <div className="h-3.5 w-4/5 rounded bg-slate-100" />
                <div className="h-3.5 w-3/5 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : medicines.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/30 px-6 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
            💊
          </div>
          <h2 className="text-base font-semibold text-slate-800">
            এখনও কোনো ওষুধ যোগ করা হয়নি
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            আপনার বর্তমান প্রেসক্রিপশনের ওষুধ যোগ করলে সময়সূচি ও পরামর্শ সহজে
            মনে রাখতে পারবেন।
          </p>
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="mt-4 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            + প্রথম ওষুধ যোগ করুন
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {medicines.map((med) => (
            <article
              key={med._id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-emerald-900">
                      {med.medicineName}
                    </h2>
                    <span className="mt-1 inline-flex items-center rounded-md bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 ring-1 ring-orange-200/70">
                      প্রতি {med.eatingHour} পরপর
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(med)}
                    aria-label="মুছে ফেলুন"
                    title="মুছে ফেলুন"
                    className="shrink-0 cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" />
                    </svg>
                  </button>
                </div>

                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">📅</span>
                    <span className="font-medium text-slate-700">
                      {formatShortDate(med.fromDate)} →{" "}
                      {formatShortDate(med.endDate)}
                    </span>
                  </div>
                  {med.doctorName && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🩺</span>
                      <span className="truncate">{med.doctorName}</span>
                    </div>
                  )}
                  {med.treatmentInstitute && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🏥</span>
                      <span className="truncate">{med.treatmentInstitute}</span>
                    </div>
                  )}
                </dl>
              </div>

              {(med.exerciseRecommended || med.specialDietRecommended) && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  {med.exerciseRecommended && (
                    <div className="rounded-xl bg-emerald-50/70 px-3 py-2 text-emerald-900">
                      <span className="font-semibold">🚶 ব্যায়াম:</span>{" "}
                      {med.exerciseDetails || "প্রযোজ্য"}
                    </div>
                  )}
                  {med.specialDietRecommended && (
                    <div className="rounded-xl bg-amber-50/70 px-3 py-2 text-amber-950">
                      <span className="font-semibold">🥗 ডায়েট:</span>{" "}
                      {med.specialDietDetails || "প্রযোজ্য"}
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <AddMedicineModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        onAdded={(newMed) => setMedicines((prev) => [newMed, ...prev])}
        currentUser={user}
      />
    </section>
  );
}
