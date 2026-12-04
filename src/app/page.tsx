"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Card, MoodPicker, ProgressRing, SectionHeader } from "@/components/ui";
import {
  ArticleModal,
  BmiCalculatorModal,
  BreathingModal,
  CounselorModal,
  ProgramModal,
  StressCheckModal,
  interpretStress,
} from "@/components/WellnessModals";
import { articles, counselors, healthyRecipes, programs, services } from "@/lib/content";
import { useApp } from "@/lib/store";
import { GOAL_LABEL, MOOD_META } from "@/lib/types";

function serviceHref(id: string, fallback: string) {
  if (id === "jurnal") return "/mental#jurnal";
  if (id === "konsul") return "/mental#konselor";
  if (id === "komunitas") return "/mental#komunitas";
  if (id === "air") return "/diet#hidrasi";
  return fallback;
}

export default function HomePage() {
  const { state, today, addWater, setMood } = useApp();
  const [query, setQuery] = useState("");
  const [articleFilter, setArticleFilter] = useState<"Semua" | "Nutrisi" | "Mental">("Semua");

  const [bmiOpen, setBmiOpen] = useState(false);
  const [breathOpen, setBreathOpen] = useState(false);
  const [stressOpen, setStressOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<string | null>(null);
  const [activeProgram, setActiveProgram] = useState<string | null>(null);
  const [activeCounselor, setActiveCounselor] = useState<string | null>(null);

  const caloriesToday = state.meals.reduce((sum, m) => sum + m.calories, 0);
  const waterPct = Math.min(
    100,
    Math.round((state.waterMl / Math.max(1, state.profile.waterTargetMl)) * 100),
  );
  const todayMood = today ? state.moods[today] : undefined;

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return null;
    const matchedServices = services.filter((s) =>
      s.label.toLowerCase().includes(normalizedQuery),
    );
    const matchedPrograms = programs.filter(
      (p) =>
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery),
    );
    const matchedArticles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(normalizedQuery) ||
        a.category.toLowerCase().includes(normalizedQuery),
    );
    const matchedRecipes = healthyRecipes.filter((r) =>
      r.name.toLowerCase().includes(normalizedQuery),
    );
    const matchedCounselors = counselors.filter(
      (c) =>
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.role.toLowerCase().includes(normalizedQuery),
    );
    return {
      services: matchedServices,
      programs: matchedPrograms,
      articles: matchedArticles,
      recipes: matchedRecipes,
      counselors: matchedCounselors,
      total:
        matchedServices.length +
        matchedPrograms.length +
        matchedArticles.length +
        matchedRecipes.length +
        matchedCounselors.length,
    };
  }, [normalizedQuery]);

  const filteredArticles = useMemo(
    () =>
      articleFilter === "Semua"
        ? articles
        : articles.filter((a) => a.category === articleFilter),
    [articleFilter],
  );

  const stressInfo = state.stressScore !== null ? interpretStress(state.stressScore) : null;

  return (
    <div className="space-y-6">
      {/* Hero Banner ala Halodoc */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-teal-600 p-5 text-white shadow-[var(--shadow-soft)] sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-mint-500/20 blur-2xl" />

        <div className="relative grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Icon name="sparkles" className="size-3.5" />
              <span>{GOAL_LABEL[state.profile.goal]}</span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Halo, {state.profile.name} 👋
            </h1>
            <p className="mt-1 max-w-xl text-sm text-white/90 sm:text-base">
              Pantau asupan diet seimbang sekaligus jaga ketenangan pikiranmu setiap hari.
            </p>

            {/* Search Bar */}
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-3.5 text-ink shadow-md">
              <Icon name="search" className="size-4 shrink-0 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari layanan, program diet, resep, artikel, atau konselor..."
                aria-label="Cari layanan dan konten kesehatan"
                className="w-full bg-transparent py-2 text-sm text-ink placeholder:text-muted outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-slate-100"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* 3-in-1 Ringkasan Harian */}
          <div className="grid grid-cols-3 gap-2.5 lg:col-span-5">
            <Link
              href="/diet"
              className="rounded-2xl bg-white/15 p-3 backdrop-blur-xs transition hover:bg-white/20"
            >
              <div className="flex items-center justify-between text-white/85">
                <span className="text-[11px] font-semibold">Kalori</span>
                <Icon name="flame" className="size-4" />
              </div>
              <p className="mt-1.5 text-lg font-extrabold tabular-nums sm:text-xl">
                {caloriesToday}
              </p>
              <p className="text-[11px] text-white/80">/{state.profile.targetCalories} kkal</p>
            </Link>

            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-xs">
              <div className="flex items-center justify-between text-white/85">
                <span className="text-[11px] font-semibold">Air Minum</span>
                <Icon name="droplet" className="size-4" />
              </div>
              <p className="mt-1.5 text-lg font-extrabold tabular-nums sm:text-xl">{waterPct}%</p>
              <button
                type="button"
                onClick={() => addWater(250)}
                className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/35"
              >
                +250 ml
              </button>
            </div>

            <Link
              href="/mental"
              className="rounded-2xl bg-white/15 p-3 backdrop-blur-xs transition hover:bg-white/20"
            >
              <div className="flex items-center justify-between text-white/85">
                <span className="text-[11px] font-semibold">Mood</span>
                <Icon name="smile" className="size-4" />
              </div>
              <p className="mt-1 text-2xl leading-none">
                {todayMood ? MOOD_META[todayMood].emoji : "🙂"}
              </p>
              <p className="mt-1 truncate text-[11px] text-white/85">
                {todayMood ? MOOD_META[todayMood].label : "Belum diisi"}
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Hasil Pencarian Langsung */}
      {searchResults && (
        <Card className="p-4 sm:p-5 animate-fade-up">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold text-ink">
              Hasil pencarian &ldquo;{query}&rdquo; ({searchResults.total})
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs font-semibold text-brand-600"
            >
              Tutup
            </button>
          </div>
          {searchResults.total === 0 ? (
            <p className="text-sm text-muted">
              Belum ditemukan kecocokan. Coba kata kunci lain seperti &ldquo;BMI&rdquo;,
              &ldquo;Napas&rdquo;, &ldquo;Tidur&rdquo;, atau &ldquo;Psikolog&rdquo;.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.services.map((s) => (
                <Link
                  key={s.id}
                  href={serviceHref(s.id, s.href)}
                  className="flex items-center gap-3 rounded-xl border border-line p-2.5 hover:bg-slate-50"
                >
                  <span className={`grid size-9 place-items-center rounded-xl ${s.tint} ${s.fg}`}>
                    <Icon name={s.icon as IconName} className="size-4" />
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-ink">{s.label}</p>
                    <p className="text-muted">Layanan Cepat</p>
                  </div>
                </Link>
              ))}
              {searchResults.programs.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveProgram(p.id)}
                  className="flex items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:bg-slate-50"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-lg">
                    {p.emoji}
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-ink">{p.title}</p>
                    <p className="text-muted">Program · {p.duration}</p>
                  </div>
                </button>
              ))}
              {searchResults.articles.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActiveArticle(a.id)}
                  className="flex items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:bg-slate-50"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-lg">
                    {a.emoji}
                  </span>
                  <div className="min-w-0 text-xs">
                    <p className="truncate font-bold text-ink">{a.title}</p>
                    <p className="text-muted">Artikel {a.category}</p>
                  </div>
                </button>
              ))}
              {searchResults.recipes.map((r) => (
                <Link
                  key={r.id}
                  href="/diet#resep"
                  className="flex items-center gap-3 rounded-xl border border-line p-2.5 hover:bg-slate-50"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-mint-100 text-lg">
                    {r.emoji}
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-ink">{r.name}</p>
                    <p className="text-muted">Resep · {r.kcal} kkal</p>
                  </div>
                </Link>
              ))}
              {searchResults.counselors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCounselor(c.id)}
                  className="flex items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:bg-slate-50"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-100 text-lg">
                    {c.emoji}
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-ink">{c.name}</p>
                    <p className="text-muted">{c.role}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Grid Layanan Cepat ala Halodoc */}
      <section className="space-y-3">
        <SectionHeader
          title="Layanan Utama"
          subtitle="Akses cepat fitur diet & mental health"
          actionLabel="Kelola Target"
          actionHref="/profil"
        />
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {services.map((item) => {
            const opensModal = item.id === "bmi" || item.id === "napas";
            if (opensModal) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    item.id === "bmi" ? setBmiOpen(true) : setBreathOpen(true)
                  }
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-3 text-center shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand-300"
                >
                  <span
                    className={`grid size-11 place-items-center rounded-2xl ${item.tint} ${item.fg} transition group-hover:scale-105 sm:size-12`}
                  >
                    <Icon name={item.icon as IconName} className="size-5 sm:size-6" />
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-ink sm:text-xs">
                    {item.label}
                  </span>
                </button>
              );
            }
            return (
              <Link
                key={item.id}
                href={serviceHref(item.id, item.href)}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-3 text-center shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand-300"
              >
                <span
                  className={`grid size-11 place-items-center rounded-2xl ${item.tint} ${item.fg} transition group-hover:scale-105 sm:size-12`}
                >
                  <Icon name={item.icon as IconName} className="size-5 sm:size-6" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-ink sm:text-xs">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Check-in Mood Cepat & Ringkasan Progress */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">Check-in Mood Hari Ini</h2>
              <p className="text-xs text-muted">
                Ketuk satu ikon untuk mencatat kondisi emosimu hari ini
              </p>
            </div>
            <Link href="/mental" className="text-xs font-semibold text-brand-600 hover:underline">
              Riwayat &amp; Jurnal
            </Link>
          </div>

          <div className="mt-4">
            <MoodPicker selectedMood={todayMood} onSelect={setMood} />
          </div>
        </Card>

        <Card className="flex items-center justify-between gap-4 p-4 sm:p-5 lg:col-span-5">
          <ProgressRing
            value={caloriesToday}
            max={state.profile.targetCalories}
            size={92}
            stroke={9}
            label={`${Math.round((caloriesToday / Math.max(1, state.profile.targetCalories)) * 100)}%`}
            sublabel="Kalori"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-ink">Progress Diet Hari Ini</p>
              <Link href="/diet" className="text-xs font-semibold text-brand-600">
                Catat Makan
              </Link>
            </div>
            <p className="text-xs text-muted">
              Tersisa{" "}
              <strong className="text-ink">
                {Math.max(0, state.profile.targetCalories - caloriesToday)} kkal
              </strong>{" "}
              dari target harianmu.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBmiOpen(true)}
                className="rounded-xl border border-line bg-slate-50 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-100"
              >
                Cek BMI
              </button>
              <Link
                href="/diet"
                className="rounded-xl bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
              >
                Buka Program Diet
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Program Pilihan */}
      <section className="space-y-3">
        <SectionHeader
          title="Program Terstruktur"
          subtitle="Ikuti panduan bertahap sesuai fokus kebutuhanmu"
        />
        <div className="grid gap-3 md:grid-cols-3">
          {programs.map((program) => {
            const joined = state.doneActivities.includes(`program:${program.id}`);
            return (
              <button
                key={program.id}
                type="button"
                onClick={() => setActiveProgram(program.id)}
                className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${program.gradient} text-2xl shadow-sm`}
                  >
                    {program.emoji}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      joined ? "bg-mint-100 text-mint-600" : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {joined ? "Sedang Diikuti" : program.tag}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-ink group-hover:text-brand-700">
                  {program.title}
                </h3>
                <p className="mt-1 text-xs text-muted">{program.subtitle}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-muted">
                  <span>{program.focus}</span>
                  <span>{program.duration}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${program.gradient}`}
                    style={{ width: `${joined ? Math.max(program.progress, 25) : program.progress}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Konsultasi Ahli & Skrining Stres */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-4 sm:p-5 lg:col-span-7">
          <SectionHeader
            title="Chat Psikolog & Konselor"
            subtitle="Pendampingan profesional untuk stres, tidur, dan pola makan"
            actionLabel="Lihat Semua"
            actionHref="/mental#konselor"
          />
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {counselors.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCounselor(c.id)}
                className="flex flex-col justify-between rounded-2xl border border-line bg-slate-50/70 p-3 text-left transition hover:border-brand-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand-100 text-xl">
                      {c.emoji}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.available
                          ? "bg-mint-100 text-mint-600"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {c.available ? "Online" : "Jadwal"}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-ink">{c.name}</p>
                  <p className="text-[11px] text-muted">{c.role}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-ink">
                    <Icon name="star" className="size-3 text-sun-500" />
                    {c.rating}
                  </span>
                  <span className="font-bold text-brand-700">{c.price}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-50/70 via-white to-indigo-50/60 p-4 sm:p-5 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 shadow-2xs">
              <Icon name="shield" className="size-3.5" />
              <span>Skrining Mandiri 1 Menit</span>
            </span>
            <h3 className="mt-3 text-base font-bold text-ink sm:text-lg">
              Cek Tingkat Stres Mingguan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
              {stressInfo
                ? `Hasil terakhirmu: ${state.stressScore}/15 (${stressInfo.level}). ${stressInfo.desc}`
                : "Jawab 5 pertanyaan singkat untuk mengetahui kondisi beban pikiranmu saat ini."}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStressOpen(true)}
              className="rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-600"
            >
              {stressInfo ? "Ulangi Cek Stres" : "Mulai Cek Stres"}
            </button>
            <button
              type="button"
              onClick={() => setBreathOpen(true)}
              className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-slate-50"
            >
              Latihan Napas 4-7-8
            </button>
          </div>
        </Card>
      </div>

      {/* Artikel Edukasi Pilihan */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
              Bacaan Sehat Pilihan
            </h2>
            <p className="text-xs text-muted sm:text-sm">
              Tips ringkas nutrisi seimbang &amp; kesehatan mental
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["Semua", "Nutrisi", "Mental"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setArticleFilter(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  articleFilter === cat
                    ? "bg-brand-500 text-white"
                    : "border border-line bg-white text-muted hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredArticles.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => setActiveArticle(article.id)}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-brand-300"
            >
              <div
                className={`flex h-24 items-center justify-between bg-gradient-to-r ${article.gradient} px-4 text-white`}
              >
                <span className="rounded-full bg-white/25 px-2.5 py-0.5 text-[11px] font-bold">
                  {article.category}
                </span>
                <span className="text-3xl transition group-hover:scale-110">{article.emoji}</span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <h3 className="text-sm font-bold leading-snug text-ink group-hover:text-brand-700">
                  {article.title}
                </h3>
                <p className="mt-3 flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Icon name="clock" className="size-3.5" />
                  <span>Baca {article.read}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Modals */}
      <BmiCalculatorModal open={bmiOpen} onClose={() => setBmiOpen(false)} />
      <BreathingModal open={breathOpen} onClose={() => setBreathOpen(false)} />
      <StressCheckModal open={stressOpen} onClose={() => setStressOpen(false)} />
      <ArticleModal articleId={activeArticle} onClose={() => setActiveArticle(null)} />
      <ProgramModal programId={activeProgram} onClose={() => setActiveProgram(null)} />
      <CounselorModal counselorId={activeCounselor} onClose={() => setActiveCounselor(null)} />
    </div>
  );
}
