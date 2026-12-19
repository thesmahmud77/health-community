"use client";

import { useEffect, useState } from "react";
import baseurl from "@/lib/axios";
import AddMedicineModal from "../Components/Medicine/AddMedicineModal";

const PrescriptionPage = ({ currentUser }) => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    const loadMedicines = async () => {
      try {
        setLoading(true);
        const res = await baseurl.get("/api/prescription");
        const medicineData = Array.isArray(res?.data?.data)
          ? res.data.data
          : [];
        setMedicines(medicineData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadMedicines();
  }, []);

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      {/* Top Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-orange-50/60 p-5 shadow-xs">
        <div>
          <span className="inline-block rounded-full bg-orange-100 px-3 py-0.5 text-xs font-semibold text-orange-700">
            Prescription Tracker
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
            আমার প্রেসক্রিপশন ও ওষুধের তালিকা
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            নির্ধারিত ওষুধ, খাওয়ার ব্যবধান, সময়কাল ও ডাক্তারের পরামর্শ সহজে
            দেখুন।
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-right flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500">মোট ওষুধ :</p>
          <p className="text-xl font-bold text-emerald-700">
            {medicines.length}
          </p>
        </div>
      </div>

      {/* বাটনের ওপরে সব ওষুধের তথ্য */}
      <div className="mb-6 space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            ওষুধের তালিকা লোড হচ্ছে...
          </div>
        ) : medicines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-300 bg-orange-50/40 p-6 text-center text-sm text-slate-600">
            এখনও কোনো ওষুধ যোগ করা হয়নি। নিচের{" "}
            <span className="font-semibold text-orange-700">
              + Add Medicine
            </span>{" "}
            বাটনে ক্লিক করে নতুন ওষুধ যুক্ত করুন।
          </div>
        ) : (
          medicines.map((med) => (
            <article
              key={med._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
            >
              {/* Assigned Medicine Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                    Assigned Medicine
                  </p>
                  <h2 className="text-xl font-bold text-emerald-800">
                    {med.medicineName}
                  </h2>
                </div>

                <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                  প্রতি {med.eatingHour} পরপর
                </span>
              </div>

              {/* Schedule & Doctor Grid */}
              <div className="mt-3.5 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    সময়কাল (Duration)
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {med.fromDate?.slice(0, 10)} → {med.endDate?.slice(0, 10)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    ডাক্তার ও প্রতিষ্ঠান
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {med.doctorName}
                  </p>
                  <p className="text-xs text-slate-600">
                    {med.treatmentInstitute}
                  </p>
                </div>
              </div>

              {/* Exercise & Special Diet Recommendations */}
              {(med.exerciseRecommended || med.specialDietRecommended) && (
                <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                  {med.exerciseRecommended && (
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-sm">
                      <p className="text-xs font-bold text-emerald-800">
                        ব্যায়ামের পরামর্শ
                      </p>
                      <p className="mt-0.5 text-slate-700">
                        {med.exerciseDetails}
                      </p>
                    </div>
                  )}

                  {med.specialDietRecommended && (
                    <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3 text-sm">
                      <p className="text-xs font-bold text-orange-800">
                        বিশেষ ডায়েটের পরামর্শ
                      </p>
                      <p className="mt-0.5 text-slate-700">
                        {med.specialDietDetails}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer / Author */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span>
                  যোগ করেছেন:{" "}
                  <strong className="font-semibold text-slate-700">
                    {med.authorName}
                  </strong>{" "}
                  ({med.authorEmail})
                </span>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Add Medicine Button */}
      <button
        type="button"
        onClick={() => setOpenModal(true)}
        className="cursor-pointer rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:from-emerald-700 hover:to-emerald-800"
      >
        + Add Medicine
      </button>

      {/* Modal */}
      <AddMedicineModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        onAdded={(newMed) => setMedicines((prev) => [newMed, ...prev])}
        currentUser={currentUser}
      />
    </section>
  );
};

export default PrescriptionPage;
