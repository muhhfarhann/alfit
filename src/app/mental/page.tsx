"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { Card, MoodPicker, SectionHeader } from "@/components/ui";
import {
  BreathingModal,
  CounselorModal,
  StressCheckModal,
  interpretStress,
} from "@/components/WellnessModals";
import { communityCircles, counselors, meditations } from "@/lib/content";
import { useApp } from "@/lib/store";
import { MOOD_META, todayKey, type Mood } from "@/lib/types";

const MOODS: Mood[] = ["great", "good", "okay", "low", "bad"];
const PROMPTS = [
  "Hal kecil apa yang paling aku syukuri hari ini?",
  "Pikiran apa yang bisa kulepaskan sebelum tidur malam ini?",
  "Satu langkah kecil yang membuatku bangga hari ini...",
];

export default function MentalPage() {
  const { state, today, setMood, saveJournal, removeJournal, toggleActivity } = useApp();
  const [journalText, setJournalText] = useState("");
  const [journalMoodOverride, setJournalMoodOverride] = useState<Mood | null>(null);

  const [breathActivity, setBreathActivity] = useState<{ id: string; title: string } | null>(null);
  const [stressOpen, setStressOpen] = useState(false);
  const [activeCounselor, setActiveCounselor] = useState<string | null>(null);

  const todayMood = today ? state.moods[today] : undefined;
  const journalMood = journalMoodOverride ?? todayMood ?? "good";
  const stressInfo = state.stressScore !== null ? interpretStress(state.stressScore) : null;

  const last7Days = useMemo(() => {
    if (!today) {
      return ["H-6", "H-5", "H-4", "H-3", "H-2", "H-1", "Hari ini"].map((day, idx) => ({
        key: `placeholder-${idx}`,
        day,
        mood: undefined as Mood | undefined,
      }));
    }
    const [y, m, dNum] = today.split("-").map(Number);
    const out: { key: string; day: string; mood?: Mood }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(y, m - 1, dNum - i);
      const key = todayKey(d);
      const label = i === 0 ? "Hari ini" : d.toLocaleDateString("id-ID", { weekday: "short" });
      out.push({ key, day: label, mood: state.moods[key] });
    }
    return out;
  }, [state.moods, today]);

  const handleSaveJournal = (e: FormEvent) => {
    e.preventDefault();
    if (!journalText.trim()) return;
    saveJournal(journalText.trim(), journalMood);
    setJournalText("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">
            <Icon name="brain" className="size-3.5" />
            <span>Mental Wellness Space</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
            Kesehatan Mental &amp; Konsultasi
          </h1>
          <p className="text-sm text-muted">
            Ruang aman untuk memantau mood, latihan napas, refleksi diri, dan konsultasi ahli.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBreathActivity({ id: "napas-478", title: "Latihan Napas 4-7-8" })}
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600 sm:self-auto"
        >
          <Icon name="wind" className="size-4" />
          <span>Mulai Latihan Napas</span>
        </button>
      </div>

      {/* Mood Check-in + Tren 7 Hari */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-6">
          <h2 className="text-base font-bold text-ink">Bagaimana perasaanmu hari ini?</h2>
          <p className="text-xs text-muted">
            Catatan mood membantumu mengenali pola emosi dan pemicu stres.
          </p>
          <div className="mt-4">
            <MoodPicker
              selectedMood={todayMood}
              onSelect={(m) => {
                setMood(m);
                setJournalMoodOverride(m);
              }}
            />
          </div>
        </Card>

        <Card className="p-5 lg:col-span-6">
          <SectionHeader
            title="Riwayat Mood 7 Hari"
            subtitle="Rekam jejak emosimu seminggu terakhir"
          />
          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {last7Days.map((item) => {
              const meta = item.mood ? MOOD_META[item.mood] : null;
              return (
                <div
                  key={item.key}
                  className="flex flex-col items-center justify-between rounded-2xl border border-line bg-slate-50/60 p-2 text-center"
                >
                  <span className="text-[10px] font-semibold text-muted">{item.day}</span>
                  <span className="my-2 text-2xl">{meta ? meta.emoji : "·"}</span>
                  <span
                    className="h-1.5 w-6 rounded-full"
                    style={{ backgroundColor: meta ? meta.color : "#e2e8f0" }}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Latihan Napas & Meditasi Cepat */}
      <section className="space-y-3">
        <SectionHeader
          title="Relaksasi &amp; Mindfulness Cepat"
          subtitle="Sesi singkat 3–8 menit kapan saja kamu butuh jeda"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {meditations.map((item) => {
            const done = state.doneActivities.includes(item.id);
            return (
              <Card key={item.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-2xl">
                      {item.emoji}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        done ? "bg-mint-100 text-mint-600" : "bg-slate-100 text-muted"
                      }`}
                    >
                      {done ? "Selesai" : `${item.minutes} mnt`}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-ink">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{item.desc}</p>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBreathActivity({ id: item.id, title: item.title })}
                    className="flex-1 rounded-xl bg-brand-500 py-2 text-xs font-bold text-white hover:bg-brand-600"
                  >
                    Panduan
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActivity(item.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                      done
                        ? "border-mint-500 bg-mint-100 text-mint-600"
                        : "border-line text-muted hover:bg-slate-50"
                    }`}
                  >
                    {done ? "✓" : "Tandai"}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Cek Stres + Jurnal Refleksi */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-50/70 via-white to-indigo-50/70 p-5 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 shadow-2xs">
              <Icon name="activity" className="size-3.5" />
              <span>Evaluasi Diri</span>
            </span>
            <h2 className="mt-3 text-lg font-bold text-ink">Cek Tingkat Stres</h2>
            {stressInfo ? (
              <div className="mt-3 rounded-2xl border border-line bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-ink">
                    {state.stressScore} / 15
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${stressInfo.tone}`}>
                    {stressInfo.level}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{stressInfo.desc}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">
                Belum ada riwayat cek stres. Yuk luangkan 1 menit untuk mengukur beban pikiranmu.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setStressOpen(true)}
            className="mt-5 w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            {stressInfo ? "Ulangi Cek Stres" : "Mulai Skrining Stres"}
          </button>
        </Card>

        {/* Jurnal Refleksi */}
        <Card className="p-5 lg:col-span-7">
          <div id="jurnal" className="scroll-mt-24">
            <SectionHeader
              title="Jurnal Refleksi Pribadi"
              subtitle="Tersimpan aman di perangkat & Firebase akun perangkatmu"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setJournalText(prompt + " ")}
                  className="rounded-full border border-line bg-slate-50 px-3 py-1 text-[11px] font-medium text-muted hover:border-brand-300 hover:text-ink"
                >
                  + {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveJournal} className="mt-3 space-y-3">
              <textarea
                rows={3}
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="Tuliskan isi pikiranmu hari ini tanpa menghakimi..."
                className="w-full rounded-2xl border border-line bg-slate-50/70 p-3.5 text-sm outline-none focus:border-brand-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {MOODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setJournalMoodOverride(m)}
                      title={MOOD_META[m].label}
                      className={`grid size-9 place-items-center rounded-xl border text-lg transition ${
                        journalMood === m
                          ? "border-brand-500 bg-brand-50"
                          : "border-transparent hover:bg-slate-100"
                      }`}
                    >
                      {MOOD_META[m].emoji}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
                >
                  Simpan Jurnal
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {state.journals.map((entry) => {
                const meta = MOOD_META[entry.mood];
                const dateLabel = new Date(entry.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-line bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                        <span>{meta.emoji}</span>
                        <span>{meta.label}</span>
                        <span className="font-normal text-muted">· {dateLabel}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeJournal(entry.id)}
                        aria-label="Hapus catatan jurnal"
                        className="rounded-lg p-1 text-muted hover:bg-coral-100 hover:text-coral-600"
                      >
                        <Icon name="trash" className="size-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/90">{entry.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Direktori Konselor ala Halodoc */}
      <section id="konselor" className="space-y-3 scroll-mt-24">
        <SectionHeader
          title="Psikolog &amp; Konselor Pilihan"
          subtitle="Konsultasi nyaman untuk kesehatan mental dan pola hidup sehat"
        />
        <div className="grid gap-3 md:grid-cols-3">
          {counselors.map((c) => (
            <Card key={c.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-brand-100 text-2xl">
                      {c.emoji}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{c.name}</h3>
                      <p className="text-xs text-muted">{c.role}</p>
                      <p className="text-[11px] text-muted">{c.experience}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.available
                        ? "bg-mint-100 text-mint-600"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {c.available ? "Online" : "Jadwal"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink/80"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                    <Icon name="star" className="size-3.5 text-sun-500" />
                    {c.rating} ({c.reviews})
                  </span>
                  <p className="text-xs font-extrabold text-brand-700">{c.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCounselor(c.id)}
                  className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
                >
                  Chat / Jadwal
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Komunitas Dukungan */}
      <section id="komunitas" className="space-y-3 scroll-mt-24">
        <SectionHeader
          title="Ruang Komunitas Dukungan"
          subtitle="Bertumbuh bersama dalam lingkungan yang positif dan aman"
        />
        <div className="grid gap-3 md:grid-cols-3">
          {communityCircles.map((circle) => {
            const key = `circle:${circle.id}`;
            const joined = state.doneActivities.includes(key);
            return (
              <Card key={circle.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-2xl bg-rose-100 text-2xl">
                      {circle.emoji}
                    </span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                      {circle.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-ink">{circle.name}</h3>
                  <p className="text-[11px] font-semibold text-muted">{circle.members}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink/80">{circle.topic}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActivity(key)}
                  className={`mt-4 w-full rounded-xl py-2 text-xs font-bold transition ${
                    joined
                      ? "bg-mint-100 text-mint-600"
                      : "border border-line bg-slate-50 text-ink hover:bg-slate-100"
                  }`}
                >
                  {joined ? "✓ Sudah Bergabung" : "Gabung Lingkar Dukungan"}
                </button>
              </Card>
            );
          })}
        </div>
      </section>

      <BreathingModal
        open={Boolean(breathActivity)}
        onClose={() => setBreathActivity(null)}
        activityId={breathActivity?.id}
        title={breathActivity?.title}
      />
      <StressCheckModal open={stressOpen} onClose={() => setStressOpen(false)} />
      <CounselorModal counselorId={activeCounselor} onClose={() => setActiveCounselor(null)} />
    </div>
  );
}
