"use client";
import { useMemo, useState } from "react";

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const taka = (n) => `৳${bn(n)}`;

const TYPE_FILTERS = [
  { key: "all", label: "সব" },
  { key: "government", label: "সরকারি" },
  { key: "private", label: "প্রাইভেট" },
  { key: "lab", label: "ল্যাব" },
];
const TYPE_LABEL = { government: "সরকারি", private: "প্রাইভেট", lab: "ল্যাব" };

const isProviderVerified = (p) => Boolean(p?.isVerified ?? p?.verified);

// { government: [], private: [], lab: [] } অথবা array — সব ফরম্যাট সাপোর্ট করবে
const normalizeProviders = (p) => {
  if (!p) return [];
  if (Array.isArray(p)) return p;
  return [
    ...(p.government || []).map((x) => ({
      ...x,
      type: x.type || "government",
    })),
    ...(p.private || []).map((x) => ({ ...x, type: x.type || "private" })),
    ...(p.lab || []).map((x) => ({ ...x, type: x.type || "lab" })),
  ];
};

const getVariants = (t) => {
  if (!t) return [];
  if (t.variants?.length) {
    return t.variants.map((v) => ({
      ...v,
      providers: normalizeProviders(v.providers),
    }));
  }
  return [
    {
      id: t.id,
      label: t.nameBn || t.name,
      costSummary: t.costSummary,
      providers: normalizeProviders(t.providers),
    },
  ];
};

/* ---------- ছোট UI অংশ ---------- */

const Card = ({ className = "", children }) => (
  <section
    className={`rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6 ${className}`}
  >
    {children}
  </section>
);

const PILL_TONES = {
  emerald: "bg-emerald-100 text-emerald-800",
  rose: "bg-rose-100 text-rose-700",
  amber: "bg-amber-100 text-amber-800",
};
const Pill = ({ tone = "emerald", children }) => (
  <span
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${PILL_TONES[tone]}`}
  >
    {children}
  </span>
);

const Chip = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex shrink-0 cursor-pointer items-center rounded-full px-4 py-1.5 text-sm font-semibold transition ${
      active
        ? "bg-emerald-600 text-white shadow-sm"
        : "border border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-100"
    }`}
  >
    {children}
  </button>
);

const BulletList = ({ items = [], dot = "bg-emerald-500" }) => (
  <ul className="space-y-2.5 text-[15px] leading-relaxed text-slate-700">
    {items.map((x, i) => (
      <li key={i} className="flex gap-2.5">
        <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
        <span>{x}</span>
      </li>
    ))}
  </ul>
);

const TipCard = ({ icon, title, items }) =>
  items?.length ? (
    <Card>
      <h3 className="mb-3 text-lg font-bold text-slate-900">
        {icon} {title}
      </h3>
      <BulletList items={items} />
    </Card>
  ) : null;

/* ---------- মূল কম্পোনেন্ট ---------- */

const TestGuide = ({ tests = [], initialCategory = "all" }) => {
  const [category, setCategory] = useState(initialCategory);
  const [testId, setTestId] = useState(null);
  const [query, setQuery] = useState("");
  const [variantIdx, setVariantIdx] = useState(0);
  const [typeFilter, setTypeFilter] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // ১) ডেটা থেকে ক্যাটাগরি (id → লেবেল)
  const categories = useMemo(() => {
    const map = new Map();
    tests.forEach((t) => {
      if (t?.category && !map.has(t.category)) {
        map.set(t.category, t.categoryBn || t.category);
      }
    });
    return [["all", "সব"], ...map.entries()];
  }, [tests]);

  const categoryLabel = categories.find(([k]) => k === category)?.[1] || "সব";

  // ২) ক্যাটাগরি অনুযায়ী টেস্ট, তারপর সার্চ অনুযায়ী
  const categoryTests = useMemo(
    () =>
      category === "all" ? tests : tests.filter((t) => t.category === category),
    [tests, category],
  );
  const visibleTests = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryTests;
    return categoryTests.filter(
      (t) =>
        t.nameBn?.toLowerCase().includes(q) ||
        t.name?.toLowerCase().includes(q),
    );
  }, [categoryTests, query]);

  // ৩) নির্বাচিত টেস্ট; না থাকলে তালিকার প্রথমটি
  const activeTest =
    categoryTests.find((t) => t.id === testId) ||
    visibleTests[0] ||
    categoryTests[0];
  const variants = getVariants(activeTest);
  const variant = variants[variantIdx] || variants[0];
  const cs = variant?.costSummary;
  const minAmount = cs?.minimum?.amount ?? 0;

  // ৪) প্রতিষ্ঠান: ফিল্টার + দামের ক্রমে সাজানো
  const providers = useMemo(() => {
    if (!variant?.providers?.length) return [];
    const list = variant.providers
      .filter((p) => typeFilter === "all" || p.type === typeFilter)
      .filter((p) => !verifiedOnly || isProviderVerified(p));
    return [...list].sort(
      (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    );
  }, [variant, typeFilter, verifiedOnly]);

  const selectCategory = (key) => {
    setCategory(key);
    setTestId(null);
    setQuery("");
    setVariantIdx(0);
    setTypeFilter("all");
    setVerifiedOnly(false);
  };
  const selectTest = (id) => {
    setTestId(id);
    setVariantIdx(0);
    setTypeFilter("all");
    setVerifiedOnly(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* ---------- হিরো ---------- */}
      <header className="mb-6 grid gap-5 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm md:grid-cols-[1fr_300px] md:p-8">
        <div>
          <Pill>টেস্ট ও ডায়াগনস্টিক গাইড</Pill>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            টেস্ট ও ডায়াগনস্টিক নির্দেশিকা
          </h1>
          <p className="mt-3 leading-relaxed text-slate-600">
            প্রতিটি টেস্টের প্রস্তুতি, সতর্কতা, আনুমানিক খরচ ও নির্ভরযোগ্য
            প্রতিষ্ঠানের তথ্য এক জায়গায়।
          </p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-5 text-white shadow-lg">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            সচেতন সিদ্ধান্ত
          </span>
          <p className="mt-3 text-xl font-bold leading-snug">
            {bn(tests.length)}টি টেস্টের গাইড
          </p>
          <p className="mt-2 text-sm leading-relaxed text-emerald-50/90">
            খরচ তুলনা করে, ভেরিফাইড প্রতিষ্ঠান বেছে নিন।
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* ---------- বাম: বিস্তারিত ---------- */}
        <main className="order-2 min-w-0 space-y-5 lg:order-1">
          {!activeTest ? (
            <Card>
              <p className="text-center text-sm text-slate-500">
                কোনো টেস্ট পাওয়া যায়নি।
              </p>
            </Card>
          ) : (
            <>
              {/* টেস্টের শিরোনাম */}
              <Card>
                <Pill>{activeTest.categoryBn || activeTest.category}</Pill>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {activeTest.nameBn || activeTest.name}
                </h2>
                {activeTest.nameBn && (
                  <p className="text-sm text-slate-500">{activeTest.name}</p>
                )}
                {activeTest.description && (
                  <p className="mt-3 leading-relaxed text-slate-600">
                    {activeTest.description}
                  </p>
                )}
                {(activeTest.duration || activeTest.reportDeliveryTime) && (
                  <p className="mt-3 text-xs font-medium text-slate-500">
                    {activeTest.duration && <>⏱ {activeTest.duration} </>}
                    {activeTest.reportDeliveryTime && (
                      <>• রিপোর্ট: {activeTest.reportDeliveryTime}</>
                    )}
                  </p>
                )}
              </Card>

              {/* করণীয় ও সতর্কতা */}
              {(activeTest.todo?.length > 0 ||
                activeTest.aware?.length > 0) && (
                <div className="grid gap-5 md:grid-cols-2">
                  {activeTest.todo?.length > 0 && (
                    <section className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
                      <Pill>করণীয়</Pill>
                      <div className="mt-4">
                        <BulletList items={activeTest.todo} />
                      </div>
                    </section>
                  )}
                  {activeTest.aware?.length > 0 && (
                    <section className="rounded-3xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
                      <Pill tone="rose">সতর্কতা</Pill>
                      <div className="mt-4">
                        <BulletList
                          items={activeTest.aware}
                          dot="bg-rose-500"
                        />
                      </div>
                    </section>
                  )}
                </div>
              )}

              {activeTest.disclaimer && (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  {activeTest.disclaimer}
                </p>
              )}

              {/* খরচের তুলনা */}
              <Card>
                <h3 className="text-xl font-bold text-slate-900">
                  💰 {activeTest.nameBn || activeTest.name}-এর খরচের তুলনা:
                  কোথায় কত টাকা
                </h3>

                {variants.length > 1 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {variants.map((v, i) => (
                      <Chip
                        key={v.id || i}
                        active={variantIdx === i}
                        onClick={() => {
                          setVariantIdx(i);
                          setTypeFilter("all");
                        }}
                      >
                        {v.label}
                      </Chip>
                    ))}
                  </div>
                )}

                <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 sm:text-sm">
                  {cs?.note ||
                    "প্রকৃত খরচ হাসপাতালের শাখাভেদে বা সময়ভেদে ভিন্ন হতে পারে। যাওয়ার আগে ফোন করে নিশ্চিত হয়ে নিন।"}
                </p>

                {cs && (
                  <div className="mt-4 rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                    <p className="mb-3 text-center font-semibold text-slate-800">
                      {variant.label}
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        ["সর্বনিম্ন", cs.minimum],
                        ["মাঝামাঝি (গড়)", cs.middle],
                        ["সর্বোচ্চ", cs.maximum],
                      ].map(([title, item]) => (
                        <div key={title}>
                          <p className="text-lg font-extrabold text-emerald-700 sm:text-2xl">
                            {taka(item?.amount)}
                          </p>
                          <p className="text-sm font-semibold text-slate-800">
                            {title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item?.label}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      সর্বনিম্ন ও সর্বোচ্চের ব্যবধান{" "}
                      {taka((cs.maximum?.amount || 0) - minAmount)} (approx.)
                    </p>
                  </div>
                )}

                {/* প্রতিষ্ঠান ফিল্টার */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {TYPE_FILTERS.map((f) => (
                    <Chip
                      key={f.key}
                      active={typeFilter === f.key}
                      onClick={() => setTypeFilter(f.key)}
                    >
                      {f.label}
                    </Chip>
                  ))}
                  <label className="ml-1 flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    শুধু ভেরিফাইড ও ট্রাস্টেড
                  </label>
                </div>

                {/* প্রতিষ্ঠান তালিকা */}
                <div className="mt-4 space-y-3">
                  {providers.length === 0 ? (
                    <p className="rounded-2xl bg-slate-50 px-4 py-3 text-center text-sm text-slate-500">
                      এই ফিল্টারে কোনো প্রতিষ্ঠান নেই।
                    </p>
                  ) : (
                    providers.map((p, i) => {
                      const cheapest = i === 0 && p.price != null;
                      const verified = isProviderVerified(p);
                      return (
                        <article
                          key={`${p.name}-${i}`}
                          className={`rounded-2xl border bg-white p-4 transition hover:shadow-md ${
                            cheapest
                              ? "border-emerald-400 ring-1 ring-emerald-200"
                              : "border-emerald-100"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-900">
                                {p.name}
                              </h4>
                              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                {cheapest && (
                                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700 ring-1 ring-amber-200">
                                    💡 সবচেয়ে কম
                                  </span>
                                )}
                                {verified ? (
                                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700 ring-1 ring-emerald-200">
                                    ✓ ভেরিফাইড ও ট্রাস্টেড
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-orange-700 ring-1 ring-orange-200">
                                    যাচাই চলছে
                                  </span>
                                )}
                                {p.tags?.map((t) => (
                                  <span
                                    key={t}
                                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              {p.price != null ? (
                                <>
                                  <p className="text-lg font-extrabold text-emerald-700">
                                    {taka(p.price)}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                      (approx.)
                                    </span>
                                  </p>
                                  {p.discountPercent ? (
                                    <p className="text-xs font-semibold text-amber-700">
                                      -{bn(p.discountPercent)}% ছাড়
                                    </p>
                                  ) : null}
                                  <p className="text-xs text-slate-500">
                                    +{taka(Math.max(p.price - minAmount, 0))}
                                  </p>
                                </>
                              ) : (
                                <p className="text-sm text-slate-500">
                                  নির্দিষ্ট মূল্য নেই
                                </p>
                              )}
                            </div>
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            📍 {p.city} · {TYPE_LABEL[p.type] || p.type}
                          </p>
                          {p.note && (
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                              {p.note}
                            </p>
                          )}
                          {p.phone && (
                            <p className="mt-1 text-xs text-slate-500">
                              📞 {p.phone}
                            </p>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </Card>

              {/* টিপস */}
              <TipCard
                icon="📌"
                title="খরচের হিসাবে যা মনে রাখবেন"
                items={activeTest.beforeKnowingCost}
              />
              <TipCard
                icon="💡"
                title="খরচ কমানোর টিপস"
                items={activeTest.reduceCostTips}
              />
              <TipCard
                icon="🔎"
                title="বিশ্বাসযোগ্য কিনা কীভাবে বুঝবেন"
                items={activeTest.trustedInstituteTips}
              />

              {(activeTest.sources?.length > 0 || activeTest.lastUpdated) && (
                <p className="px-1 text-[11px] leading-relaxed text-slate-500">
                  {activeTest.sources?.length > 0 && (
                    <>সূত্র: {activeTest.sources.join(", ")}। </>
                  )}
                  {activeTest.lastUpdated && (
                    <>সর্বশেষ আপডেট: {activeTest.lastUpdated}। </>
                  )}
                  মূল্য ও তথ্য বদলাতে পারে; চূড়ান্ত সিদ্ধান্তের আগে ফোনে যাচাই
                  করুন।
                </p>
              )}
            </>
          )}
        </main>

        {/* ---------- ডান: আগে সব ক্যাটাগরি, তারপর টেস্ট ---------- */}
        <aside className="order-1 space-y-4 lg:order-2 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <Card className="!p-4 sm:!p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">
              ক্যাটাগরি
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map(([key, label]) => (
                <Chip
                  key={key}
                  active={category === key}
                  onClick={() => selectCategory(key)}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </Card>

          <Card className="!p-4 sm:!p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">
              {categoryLabel} — টেস্ট ({bn(categoryTests.length)})
            </h2>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="টেস্ট খুঁজুন..."
              className="mb-3 w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
              {visibleTests.length === 0 ? (
                <p className="py-3 text-center text-sm text-slate-500">
                  কিছু পাওয়া যায়নি।
                </p>
              ) : (
                visibleTests.map((t) => {
                  const active = activeTest?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectTest(t.id)}
                      className={`block w-full cursor-pointer rounded-xl px-3 py-2 text-left transition ${
                        active
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "text-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      <span className="block text-sm font-bold">
                        {t.nameBn || t.name}
                      </span>
                      {t.nameBn && (
                        <span
                          className={`block truncate text-[11px] ${
                            active ? "text-emerald-50/90" : "text-slate-500"
                          }`}
                        >
                          {t.name}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};

export default TestGuide;
