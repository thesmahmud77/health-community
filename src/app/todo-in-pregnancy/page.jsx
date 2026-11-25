"use client";

import { useState } from "react";
import Link from "next/link";

const TRIMESTER_DATA = {
  first: {
    tabLabel: "১ম ত্রৈমাসিক",
    badge: "১–১২ সপ্তাহ",
    heading: "প্রথম ত্রৈমাসিক (১–১২ সপ্তাহ)",
    summary:
      "ফলিক অ্যাসিড নিয়মিত গ্রহণ করুন (সাধারণত দিনে ৪০০ মাইক্রোগ্রাম, ডাক্তারের পরামর্শ অনুযায়ী)। বমি ভাব কমাতে একবারে বেশি না খেয়ে অল্প অল্প করে বারবার খান এবং পর্যাপ্ত পানি পান করুন।",
    bannerImage:
      "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80",
    bannerAlt: "গর্ভাবস্থার প্রথম ত্রৈমাসিকে যত্ন ও পুষ্টি",
    tests: [
      "প্রথম আল্ট্রাসনোগ্রাম (৬–৮ সপ্তাহ — গর্ভধারণ নিশ্চিত ও হৃদস্পন্দন দেখা)",
      "রক্তের গ্রুপ ও Rh ফ্যাক্টর পরীক্ষা",
      "হিমোগ্লোবিন, পূর্ণাঙ্গ রক্ত পরীক্ষা (CBC) ও প্রস্রাব পরীক্ষা",
      "থাইরয়েড (TSH) ও ব্লাড সুগার স্ক্রিনিং",
    ],
  },
  second: {
    tabLabel: "২য় ত্রৈমাসিক",
    badge: "১৩–২৬ সপ্তাহ",
    heading: "দ্বিতীয় ত্রৈমাসিক (১৩–২৬ সপ্তাহ)",
    summary:
      "ডাক্তারের পরামর্শে আয়রন, ফলিক অ্যাসিড ও ক্যালসিয়াম সাপ্লিমেন্ট নিয়মিত নিন। শরীরের ওজন ও রক্তচাপ নিয়মিত পর্যবেক্ষণ করুন এবং ডাক্তারের অনুমোদনে হালকা হাঁটা বা প্রসবপূর্ব ব্যায়াম করুন।",
    bannerImage:
      "https://images.unsplash.com/photo-1493894473891-10fc1e5dbd22?auto=format&fit=crop&w=900&q=80",
    bannerAlt: "দ্বিতীয় ত্রৈমাসিকে মাতৃত্ব ও সুস্থতা",
    tests: [
      "অ্যানোমালি স্ক্যান / Level-II আল্ট্রাসনোগ্রাম (১৮–২২ সপ্তাহ)",
      "গ্লুকোজ টলারেন্স টেস্ট / OGTT (২৪–২৮ সপ্তাহ)",
      "নিয়মিত রক্তচাপ, ওজন ও হিমোগ্লোবিন পরীক্ষা",
    ],
  },
  third: {
    tabLabel: "৩য় ত্রৈমাসিক",
    badge: "২৭–৪০ সপ্তাহ",
    heading: "তৃতীয় ত্রৈমাসিক (২৭–৪০ সপ্তাহ)",
    summary:
      "প্রতিদিন শিশুর নড়াচড়া খেয়াল করুন (সাধারণত ২ ঘণ্টায় অন্তত ১০ বার নড়াচড়া স্বাভাবিক ধরা হয়)। প্রসবের সম্ভাব্য সময়ের আগেই প্রয়োজনীয় কাগজপত্র ও হাসপাতালের ব্যাগ গুছিয়ে রাখুন।",
    bannerImage:
      "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=900&q=80",
    bannerAlt: "তৃতীয় ত্রৈমাসিকে প্রস্তুতি ও বিশ্রাম",
    tests: [
      "গ্রোথ স্ক্যান ও বায়োফিজিক্যাল প্রোফাইল (ডাক্তারের নির্দেশনা অনুযায়ী)",
      "প্লাসেন্টার অবস্থান ও অ্যামনিওটিক ফ্লুইড পর্যবেক্ষণ",
      "রক্তচাপ ও প্রস্রাবে প্রোটিন পরীক্ষা (প্রি-এক্লাম্পসিয়া সতর্কতা)",
      "GBS স্ক্রিনিং ও প্রসবপূর্ব প্রয়োজনীয় ডায়াগনস্টিক টেস্ট",
    ],
  },
};

const DOS = [
  "নিয়মিত অ্যান্টিনেটাল চেকআপ ও নির্ধারিত ওষুধ/সাপ্লিমেন্ট গ্রহণ করুন",
  "পর্যাপ্ত নিরাপদ পানি ও সুষম পুষ্টিকর খাবার (শাকসবজি, ফল, ডাল, মাছ/ডিম/দুধ) খান",
  "প্রতিদিন ৭–৮ ঘণ্টা পর্যাপ্ত ঘুম ও বিশ্রাম নিন; বাম কাতে শোয়ার অভ্যাস গড়ুন",
  "ডাক্তারের অনুমতিতে হালকা হাঁটা বা নিরাপদ ব্যায়াম করুন",
];

const DONTS = [
  "ধূমপান, জর্দা/তামাক, অ্যালকোহল বা যেকোনো নেশাজাতীয় দ্রব্য সম্পূর্ণ বর্জন করুন",
  "রেজিস্টার্ড ডাক্তারের পরামর্শ ছাড়া কোনো ওষুধ, ভেষজ বা পেইনকিলার খাবেন না",
  "ভারী জিনিস তোলা, হঠাৎ ঝুঁকে কাজ করা বা দীর্ঘক্ষণ দাঁড়িয়ে থাকা এড়িয়ে চলুন",
  "কাঁচা বা আধাসিদ্ধ মাংস/ডিম, অপরিশোধিত দুধ ও অস্বাস্থ্যকর বাইরের খাবার খাবেন না",
];

const NATURAL_TIPS = [
  {
    title: "বমি ভাব ও হজমের স্বস্তি",
    desc: "সকালে ঘুম থেকে উঠে বিছানায় কয়েকটি শুকনো বিস্কুট বা টোস্ট খেয়ে ধীরে উঠুন; আদা চা বা লেবু-পানি সহনীয় হলে অল্প পরিমাণে নিতে পারেন।",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80",
    alt: "হার্বাল চা ও হালকা প্রাকৃতিক যত্ন",
  },
  {
    title: "আঁশসমৃদ্ধ খাবার ও হাইড্রেশন",
    desc: "কোষ্ঠকাঠিন্য এড়াতে খাদ্যতালিকায় ইসবগুলের ভুসি, পাকা পেঁপে, কলা, শাকসবজি ও পর্যাপ্ত পানি রাখুন।",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
    alt: "তাজা ফল ও শাকসবজির পুষ্টিকর বাটি",
  },
  {
    title: "বিশ্রাম, ভঙ্গি ও মানসিক প্রশান্তি",
    desc: "পা বা গোড়ালির হালকা ফোলা কমাতে শোয়ার সময় পা সামান্য উঁচুতে রাখুন, হালকা শ্বাস-প্রশ্বাসের ব্যায়াম করুন এবং পর্যাপ্ত ঘুমান।",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=700&q=80",
    alt: "প্রশান্তি ও হালকা স্ট্রেচিং",
  },
];

const PREVENTION_TIPS = [
  "গর্ভধারণের পরিকল্পনা থেকেই শুরু করে গর্ভাবস্থায় ফলিক অ্যাসিড নিয়মিত গ্রহণ করুন",
  "ডায়াবেটিস, থাইরয়েড ও উচ্চ রক্তচাপ থাকলে ডাক্তারের তত্ত্বাবধানে নিয়ন্ত্রণে রাখুন",
  "অতিরিক্ত ক্যাফেইন (চা/কফি) ও অতিরিক্ত মানসিক চাপ এড়িয়ে চলুন",
  "প্রস্রাবে জ্বালাপোড়া, জ্বর বা যেকোনো সংক্রমণের লক্ষণ দেখা দিলে দ্রুত চিকিৎসা নিন",
];

// কাস্টম ব্র্যান্ড-থিম SVG ইল্যাস্ট্রেশন
function MaternalCareIllustration() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-5 text-white shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium text-emerald-50">
            নিরাপদ মাতৃত্ব সহায়িকা
          </span>
          <h3 className="text-lg font-bold leading-snug">
            প্রতিটি ধাপে সচেতন যত্ন ও সঠিক দিকনির্দেশনা
          </h3>
          <p className="text-xs leading-relaxed text-emerald-100">
            নিয়মিত চেকআপ, সুষম খাবার ও নিরাপদ প্রাকৃতিক অভ্যাসে গর্ভাবস্থাকে
            রাখুন স্বস্তিদায়ক।
          </p>
        </div>

        <svg
          viewBox="0 0 120 120"
          className="h-24 w-24 shrink-0 text-emerald-100"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="52" fill="white" fillOpacity="0.12" />
          <circle cx="60" cy="36" r="13" fill="#fde68a" />
          <path
            d="M36 92c0-15 11-26 24-26s24 11 24 26v6H36v-6z"
            fill="#a7f3d0"
          />
          <circle cx="71" cy="79" r="9" fill="#fef3c7" />
          <path
            d="M24 52c4-8 12-12 20-10"
            stroke="#6ee7b7"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M96 52c-4-8-12-12-20-10"
            stroke="#6ee7b7"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function PregnancyGuidePage() {
  const [activeTab, setActiveTab] = useState("first");
  const current = TRIMESTER_DATA[activeTab];

  return (
    <div className="min-h-screen bg-[#f3faf7] text-slate-800">
      {/* Top Bar (Matching MediCare Bangladesh Emerald Theme) */}
      <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm">
              MediCare
            </span>
            <span className="text-sm font-bold text-slate-800">Bangladesh</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/60 p-1 text-xs sm:text-sm font-medium">
            <Link
              href="/"
              className="rounded-full px-3.5 py-1.5 text-slate-700 transition hover:bg-white hover:text-emerald-700"
            >
              হোম
            </Link>
            <Link
              href="/community"
              className="rounded-full px-3.5 py-1.5 text-slate-700 transition hover:bg-white hover:text-emerald-700"
            >
              কমিউনিটি
            </Link>
            <Link
              href="/create-post"
              className="rounded-full bg-emerald-600 px-3.5 py-1.5 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              অভিজ্ঞতা শেয়ার
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        {/* Hero Card with Illustration */}
        <section className="grid grid-cols-1 gap-5 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              গর্ভাবস্থা ও মাতৃত্ব গাইড
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              গর্ভাবস্থায় নিরাপদ যত্ন ও দিকনির্দেশনা
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              প্রতিটি ত্রৈমাসিকের জরুরি পরীক্ষা, করণীয়-বর্জনীয় এবং দৈনন্দিন
              প্রাকৃতিক যত্নের সহজ নির্দেশিকা এক জায়গায়।
            </p>

            {/* Trimester Switcher */}
            <div className="pt-2 flex flex-wrap gap-2">
              {Object.entries(TRIMESTER_DATA).map(([key, item]) => {
                const isActive = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <MaternalCareIllustration />
          </div>
        </section>

        {/* Active Trimester Details + Image + Urgent Tests */}
        <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
            <div className="space-y-2.5 md:col-span-7">
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                {current.badge}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {current.heading}
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                {current.summary}
              </p>
            </div>

            <div className="md:col-span-5">
              <img
                src={current.bannerImage}
                alt={current.bannerAlt}
                className="h-48 w-full rounded-2xl border border-emerald-100 object-cover shadow-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
            <h3 className="text-base font-bold text-emerald-950">
              জরুরি পরীক্ষা
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {current.tests.map((test) => (
                <li key={test}>{test}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Dos & Don'ts */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
            <h2 className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-bold text-emerald-800">
              করণীয়
            </h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
              {DOS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm">
            <h2 className="inline-block rounded-full bg-rose-100 px-3.5 py-1 text-sm font-bold text-rose-700">
              বর্জনীয়
            </h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
              {DONTS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Natural Care Tips with Visual Cards */}
        <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              নিরাপদ প্রাকৃতিক টিপস (Natural Tips)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              দৈনন্দিন অস্বস্তি কমাতে ঘরোয়া ও প্রাকৃতিক অভ্যাসের সহজ পরামর্শ
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {NATURAL_TIPS.map((tip) => (
              <article
                key={tip.title}
                className="overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/30 transition hover:shadow-md"
              >
                <img
                  src={tip.image}
                  alt={tip.alt}
                  className="h-36 w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="text-sm font-bold text-emerald-950">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {tip.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Miscarriage Prevention & Emergency Notice */}
        <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            গর্ভপাত প্রতিরোধ টিপস
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            {PREVENTION_TIPS.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-700">
            রক্তপাত, তীব্র পেটব্যথা, উচ্চ জ্বর, মাথা ঘোরা বা শিশুর নড়াচড়া কমে
            গেলে দেরি না করে সঙ্গে সঙ্গে নিকটস্থ হাসপাতাল বা গাইনি বিশেষজ্ঞের
            শরণাপন্ন হন। এটি সাধারণ তথ্যভিত্তিক গাইড—ব্যক্তিগত চিকিৎসার জন্য
            অবশ্যই রেজিস্টার্ড ডাক্তারের পরামর্শ নিন।
          </div>
        </section>
      </main>
    </div>
  );
}
