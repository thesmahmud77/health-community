"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import baseurl from "@/lib/axios";

const INTERVAL_HOURS_MAP = {
  "6h": 6,
  "8h": 8,
  "12h": 12,
  "24h": 24,
};

const pad2 = (n) => String(n).padStart(2, "0");

// 24h ("08:00", "23:4") অথবা 12h ("11:04 PM") যেকোনোটাকে minutesOfDay-তে নেয়
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr || typeof timeStr !== "string") return null;
  const trimmed = timeStr.trim();

  const ampmMatch = /^(\d{1,2}):(\d{1,2})\s*(AM|PM)$/i.exec(trimmed);
  if (ampmMatch) {
    let h = Number(ampmMatch[1]);
    const m = Number(ampmMatch[2]);
    const period = ampmMatch[3].toUpperCase();
    if (h < 1 || h > 12 || m < 0 || m > 59) return null;
    if (period === "AM") h = h === 12 ? 0 : h;
    if (period === "PM") h = h === 12 ? 12 : h + 12;
    return h * 60 + m;
  }

  const h24Match = /^(\d{1,2}):(\d{1,2})$/.exec(trimmed);
  if (h24Match) {
    const h = Number(h24Match[1]);
    const m = Number(h24Match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  return null;
};

export const calculateDoseTimes = (firstTime, eatingHour) => {
  const startMinutes = parseTimeToMinutes(firstTime);
  if (startMinutes === null) return [];

  const stepHours = INTERVAL_HOURS_MAP[eatingHour] || 24;
  const count = Math.max(1, Math.floor(24 / stepHours));
  const times = [];

  for (let i = 0; i < count; i++) {
    const totalMinutes = (startMinutes + i * stepHours * 60) % 1440;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    times.push(`${pad2(h)}:${pad2(m)}`);
  }

  return times;
};

export const formatTo12Hour = (timeValue) => {
  const totalMinutes = parseTimeToMinutes(timeValue);
  if (totalMinutes === null) return timeValue || "";
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${pad2(h12)}:${pad2(m)} ${period}`;
};

const AddMedicineModal = ({ isOpen, onClose, onAdded, currentUser }) => {
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: {
      firstTime: "08:00",
      eatingHour: "8h",
      exerciseRecommended: "no",
      specialDietRecommended: "no",
      reminderEnabled: true,
    },
  });

  const firstTime = watch("firstTime");
  const eatingHour = watch("eatingHour");
  const hasExercise = watch("exerciseRecommended") === "yes";
  const hasDiet = watch("specialDietRecommended") === "yes";

  const calculatedTimes = useMemo(
    () => calculateDoseTimes(firstTime, eatingHour),
    [firstTime, eatingHour],
  );

  if (!isOpen) return null;

  const userName = currentUser?.name || currentUser?.displayName || "User";
  const userId = currentUser?._id || currentUser?.id || currentUser?.uid || "";
  const userEmail = currentUser?.email || "";

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      const times = calculateDoseTimes(data.firstTime, data.eatingHour);

      const payload = {
        authorId: userId,
        authorName: userName,
        authorEmail: userEmail,
        medicineName: data.medicineName,
        firstTime: data.firstTime,
        eatingHour: data.eatingHour,
        times, // cron-এর সাথে সরাসরি ম্যাচ করার জন্য (24h HH:MM)
        reminderEnabled: Boolean(data.reminderEnabled),
        fromDate: data.fromDate,
        endDate: data.endDate,
        doctorName: data.doctorName,
        treatmentInstitute: data.treatmentInstitute,
        exerciseRecommended: hasExercise,
        exerciseDetails: hasExercise ? data.exerciseDetails : "",
        specialDietRecommended: hasDiet,
        specialDietDetails: hasDiet ? data.specialDietDetails : "",
      };

      const res = await baseurl.post("/api/prescription", payload);
      reset();
      onAdded(res.data?.data);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-orange-700">
              ADD PRESCRIPTION
            </span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              নতুন ওষুধ যোগ করুন
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-2.5 py-1 text-sm font-semibold text-slate-500 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
          >
            ✕
          </button>
        </div>

        {/* View-only User Name */}
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-orange-50/50 px-3.5 py-2.5">
          <span className="text-xs font-semibold text-slate-600">
            User Name
          </span>
          <span className="text-sm font-bold text-emerald-900">{userName}</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Medicine Name
            </label>
            <input
              type="text"
              placeholder="যেমন: Napa Extend 665mg"
              {...register("medicineName", { required: true })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                First Medicine Time
              </label>
              <input
                type="time"
                {...register("firstTime", { required: true })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Eating Hour
              </label>
              <select
                {...register("eatingHour")}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              >
                <option value="6h">6h</option>
                <option value="8h">8h</option>
                <option value="12h">12h</option>
                <option value="24h">24h</option>
              </select>
            </div>
          </div>

          {/* Calculated Dose Times Preview (12h AM/PM) */}
          {calculatedTimes.length > 0 && (
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-emerald-900">
                Calculated Dose Times ({eatingHour} পরপর):
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {calculatedTimes.map((t, idx) => (
                  <span
                    key={`${t}-${idx}`}
                    className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200"
                  >
                    {formatTo12Hour(t)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                From Date
              </label>
              <input
                type="date"
                {...register("fromDate", { required: true })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                End Date
              </label>
              <input
                type="date"
                {...register("endDate", { required: true })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Assign Doctor Name
            </label>
            <input
              type="text"
              placeholder="ডাক্তারের নাম"
              {...register("doctorName", { required: true })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Treatment Institute Name
            </label>
            <input
              type="text"
              placeholder="হাসপাতাল বা ক্লিনিকের নাম"
              {...register("treatmentInstitute", { required: true })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>

          {/* Exercise */}
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5">
            <label className="block text-xs font-bold text-emerald-900">
              Doctor Recommend Exercise?
            </label>
            <select
              {...register("exerciseRecommended")}
              className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>

            {hasExercise && (
              <input
                type="text"
                placeholder="Exercise details"
                {...register("exerciseDetails", { required: true })}
                className="mt-2.5 w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            )}
          </div>

          {/* Special Diet */}
          <div className="rounded-xl border border-orange-200/90 bg-orange-50/50 p-3.5">
            <label className="block text-xs font-bold text-orange-900">
              Doctor Recommend Special Diet?
            </label>
            <select
              {...register("specialDietRecommended")}
              className="mt-1.5 w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>

            {hasDiet && (
              <input
                type="text"
                placeholder="Special diet details"
                {...register("specialDietDetails", { required: true })}
                className="mt-2.5 w-full rounded-xl border border-orange-300 bg-white px-3 py-2 text-sm text-slate-800 transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none"
              />
            )}
          </div>

          {/* Reminder Option */}
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-emerald-950">
              ওষুধ খাওয়ার ১৫ মিনিট আগে নোটিফিকেশন চান?
            </span>
            <input
              type="checkbox"
              {...register("reminderEnabled")}
              className="h-4 w-4 rounded accent-emerald-600"
            />
          </label>

          {/* Actions */}
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-3.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Medicine"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMedicineModal;
