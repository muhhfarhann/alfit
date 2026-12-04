"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "./icons";
import { SheetModal } from "./ui";
import { articles, counselors, programs, stressQuestions } from "@/lib/content";
import { useApp } from "@/lib/store";
import { GOAL_LABEL, type Goal } from "@/lib/types";

export function computeBmi(weightKg: number, heightCm: number) {
  const hM = Math.max(1, heightCm) / 100;
  const bmi = weightKg / (hM * hM);
  let category = "Normal";
  let tone = "bg-mint-100 text-mint-600";
  let advice = "Berat badanmu berada di rentang ideal. Pertahankan nutrisi seimbang dan hidrasi cukup.";

  if (bmi < 18.5) {
    category = "Berat Kurang";
    tone = "bg-sun-100 text-amber-800";
    advice = "Fokus pada surplus kalori sehat dengan protein cukup dan latihan beban ringan.";
  } else if (bmi >= 25 && bmi < 30) {
    category = "Berat Berlebih";
    tone = "bg-coral-100 text-coral-600";
    advice = "Targetkan defisit ringan 300–400 kkal/hari dan tambah jalan kaki 30 menit.";
  } else if (bmi >= 30) {
    category = "Obesitas";
    tone = "bg-rose-100 text-rose-700";
    advice = "Mulai defisit kalori bertahap dan pertimbangkan pendampingan ahli gizi.";
  }

  const idealMin = Math.round(18.5 * hM * hM);
  const idealMax = Math.round(24.9 * hM * hM);
  return { bmi: Number(bmi.toFixed(1)), category, tone, advice, idealMin, idealMax };
}

export function recommendCalories(weightKg: number, heightCm: number, goal: Goal) {
  // Estimasi praktis berbasis Mifflin-St Jeor rata-rata dewasa aktif ringan (faktor 1.4)
  const bmrApprox = 10 * weightKg + 6.25 * heightCm - 5 * 28;
  const maintenance = Math.round((bmrApprox * 1.38) / 50) * 50;
  if (goal === "turun") return Math.max(1350, maintenance - 350);
  if (goal === "naik") return maintenance + 300;
  return maintenance;
}

function BmiCalculatorBody({ onClose }: { onClose: () => void }) {
  const { state, updateProfile } = useApp();
  const [weight, setWeight] = useState(state.profile.weightKg);
  const [height, setHeight] = useState(state.profile.heightCm);
  const [goal, setGoal] = useState<Goal>(state.profile.goal);
  const [saved, setSaved] = useState(false);

  const info = useMemo(() => computeBmi(weight, height), [weight, height]);
  const suggestedCalories = useMemo(
    () => recommendCalories(weight, height, goal),
    [weight, height, goal],
  );

  const handleSave = () => {
    updateProfile({
      weightKg: weight,
      heightCm: height,
      goal,
      targetCalories: suggestedCalories,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 650);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="block rounded-2xl border border-line bg-slate-50/70 p-3">
          <span className="text-xs font-semibold text-muted">Berat Badan (kg)</span>
          <input
            type="number"
            min={30}
            max={220}
            value={weight}
            onChange={(e) => setWeight(Math.max(30, Number(e.target.value) || 30))}
            className="mt-1 w-full bg-transparent text-xl font-extrabold text-ink outline-none"
          />
        </label>
        <label className="block rounded-2xl border border-line bg-slate-50/70 p-3">
          <span className="text-xs font-semibold text-muted">Tinggi Badan (cm)</span>
          <input
            type="number"
            min={110}
            max={230}
            value={height}
            onChange={(e) => setHeight(Math.max(110, Number(e.target.value) || 110))}
            className="mt-1 w-full bg-transparent text-xl font-extrabold text-ink outline-none"
          />
        </label>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-muted">Tujuan Program</p>
        <div className="grid grid-cols-3 gap-2">
          {(["turun", "jaga", "naik"] as Goal[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoal(g)}
              className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                goal === g
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-line bg-white text-muted hover:bg-slate-50"
              }`}
            >
              {GOAL_LABEL[g]}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-muted">Skor BMI Kamu</p>
            <p className="text-3xl font-extrabold text-ink">{info.bmi}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${info.tone}`}>
            {info.category}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink/80">{info.advice}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-brand-200/70 pt-3 text-xs">
          <div>
            <span className="text-muted">Berat ideal</span>
            <p className="font-bold text-ink">
              {info.idealMin}–{info.idealMax} kg
            </p>
          </div>
          <div>
            <span className="text-muted">Saran kalori</span>
            <p className="font-bold text-brand-700">{suggestedCalories} kkal/hari</p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600"
      >
        <Icon name="check" className="size-4" />
        <span>{saved ? "Tersimpan ke Profil!" : "Simpan ke Profil & Target"}</span>
      </button>
    </div>
  );
}

export function BmiCalculatorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title="Kalkulator BMI & Target Kalori"
      subtitle="Hitung indeks massa tubuh sekaligus rekomendasi kalori harianmu"
    >
      {open && <BmiCalculatorBody onClose={onClose} />}
    </SheetModal>
  );
}

const BREATH_PHASES = [
  { name: "Tarik Napas", seconds: 4, hint: "Hirup perlahan lewat hidung" },
  { name: "Tahan", seconds: 7, hint: "Rilekskan bahu dan rahang" },
  { name: "Hembuskan", seconds: 8, hint: "Buang napas pelan lewat mulut" },
];

export function BreathingModal({
  open,
  onClose,
  activityId = "napas-478",
  title = "Latihan Napas 4-7-8",
}: {
  open: boolean;
  onClose: () => void;
  activityId?: string;
  title?: string;
}) {
  const { state, toggleActivity } = useApp();
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [countdown, setCountdown] = useState(BREATH_PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  const isDone = state.doneActivities.includes(activityId);

  useEffect(() => {
    if (!open || !running) return;
    const id = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((p) => {
          const next = (p + 1) % BREATH_PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          setCountdown(BREATH_PHASES[next].seconds);
          return next;
        });
        return 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [open, running]);

  const phase = BREATH_PHASES[phaseIndex];
  const orbScale =
    !running
      ? "scale-95"
      : phaseIndex === 0
        ? "scale-110"
        : phaseIndex === 1
          ? "scale-110"
          : "scale-75";

  const handleToggleRun = () => {
    if (running) {
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setPhaseIndex(0);
    setCountdown(BREATH_PHASES[0].seconds);
    setCycles(0);
  };

  return (
    <SheetModal
      open={open}
      onClose={() => {
        setRunning(false);
        onClose();
      }}
      title={title}
      subtitle="Menenangkan sistem saraf dalam beberapa siklus pernapasan"
    >
      <div className="flex flex-col items-center py-2 text-center">
        <div className="relative my-4 grid size-48 place-items-center">
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-br from-brand-300/40 to-mint-500/25 transition-transform duration-1000 ease-in-out ${orbScale}`}
          />
          <div
            className={`grid size-36 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg transition-transform duration-1000 ease-in-out ${orbScale}`}
          >
            <div>
              <p className="text-3xl font-extrabold tabular-nums">{countdown}s</p>
              <p className="text-xs font-semibold text-white/90">{phase.name}</p>
            </div>
          </div>
        </div>

        <p className="text-sm font-semibold text-ink">{phase.hint}</p>
        <p className="mt-1 text-xs text-muted">Siklus selesai: {cycles} kali</p>

        <div className="mt-5 flex w-full gap-2.5">
          <button
            type="button"
            onClick={handleToggleRun}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            <Icon name={running ? "pause" : "play"} className="size-4" />
            <span>{running ? "Jeda" : "Mulai Sesi"}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-line px-4 py-3 text-sm font-semibold text-muted hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleActivity(activityId)}
          className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
            isDone
              ? "border-mint-500 bg-mint-100 text-mint-600"
              : "border-line bg-slate-50 text-ink hover:bg-slate-100"
          }`}
        >
          <Icon name="check" className="size-4" />
          <span>{isDone ? "Sesi Tercatat Selesai" : "Tandai Selesai Hari Ini"}</span>
        </button>
      </div>
    </SheetModal>
  );
}

const STRESS_OPTIONS = [
  { label: "Tidak Pernah", score: 0 },
  { label: "Beberapa Hari", score: 1 },
  { label: "> Separuh Hari", score: 2 },
  { label: "Hampir Tiap Hari", score: 3 },
];

export function interpretStress(score: number) {
  if (score <= 4) {
    return {
      level: "Stres Rendah",
      tone: "bg-mint-100 text-mint-600",
      desc: "Kondisi emosional terpantau stabil. Pertahankan pola tidur dan rutinitas mindful.",
    };
  }
  if (score <= 9) {
    return {
      level: "Stres Sedang",
      tone: "bg-sun-100 text-amber-800",
      desc: "Ada beban pikiran yang perlu jeda. Coba latihan napas 4-7-8 atau tulis jurnal malam ini.",
    };
  }
  return {
    level: "Perlu Perhatian",
    tone: "bg-coral-100 text-coral-600",
    desc: "Tingkat stres cukup tinggi. Pertimbangkan beristirahat lebih cukup dan berbicara dengan konselor.",
  };
}

export function StressCheckModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, setStressScore } = useApp();
  const [answers, setAnswers] = useState<number[]>(() => stressQuestions.map(() => 1));
  const [submitted, setSubmitted] = useState(false);

  const totalScore = answers.reduce((a, b) => a + b, 0);
  const displayScore = submitted ? totalScore : state.stressScore;
  const result = displayScore !== null ? interpretStress(displayScore) : null;

  const handleSubmit = () => {
    setStressScore(totalScore);
    setSubmitted(true);
  };

  return (
    <SheetModal
      open={open}
      onClose={() => {
        setSubmitted(false);
        onClose();
      }}
      title="Self-Check Tingkat Stres"
      subtitle="Jawab sesuai kondisi 2 minggu terakhir (skrining mandiri, bukan diagnosis medis)"
    >
      <div className="space-y-4">
        {!submitted ? (
          <>
            <div className="space-y-3">
              {stressQuestions.map((question, idx) => (
                <div key={question} className="rounded-2xl border border-line bg-slate-50/70 p-3">
                  <p className="text-xs font-semibold text-ink sm:text-sm">
                    {idx + 1}. {question}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {STRESS_OPTIONS.map((opt) => (
                      <button
                        key={opt.score}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => prev.map((v, i) => (i === idx ? opt.score : v)))
                        }
                        className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                          answers[idx] === opt.score
                            ? "border-brand-500 bg-brand-500 text-white"
                            : "border-line bg-white text-muted hover:bg-slate-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600"
            >
              Lihat Hasil Evaluasi
            </button>
          </>
        ) : (
          result && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-muted">Skor Mandiri</p>
                    <p className="text-3xl font-extrabold text-ink">{totalScore} / 15</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${result.tone}`}>
                    {result.level}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ink/85">{result.desc}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="flex-1 rounded-xl border border-line py-2.5 text-xs font-bold text-ink hover:bg-slate-50"
                >
                  Ulangi Tes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    onClose();
                  }}
                  className="flex-1 rounded-xl bg-brand-500 py-2.5 text-xs font-bold text-white hover:bg-brand-600"
                >
                  Selesai
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </SheetModal>
  );
}

export function ArticleModal({
  articleId,
  onClose,
}: {
  articleId: string | null;
  onClose: () => void;
}) {
  const article = articles.find((a) => a.id === articleId);
  return (
    <SheetModal
      open={Boolean(article)}
      onClose={onClose}
      title={article?.title ?? ""}
      subtitle={article ? `${article.category} · Baca ${article.read}` : undefined}
    >
      {article && (
        <div className="space-y-4">
          <div
            className={`flex items-center gap-3 rounded-2xl bg-gradient-to-r ${article.gradient} p-4 text-white`}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20 text-2xl">
              {article.emoji}
            </span>
            <p className="text-sm font-medium leading-snug text-white/95">{article.summary}</p>
          </div>
          <ul className="space-y-2.5 text-sm text-ink/90">
            {article.points.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
                <span className="mt-0.5 text-brand-600">
                  <Icon name="check" className="size-4" />
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SheetModal>
  );
}

export function ProgramModal({
  programId,
  onClose,
}: {
  programId: string | null;
  onClose: () => void;
}) {
  const { state, toggleActivity } = useApp();
  const program = programs.find((p) => p.id === programId);
  const key = program ? `program:${program.id}` : "";
  const joined = key ? state.doneActivities.includes(key) : false;

  return (
    <SheetModal
      open={Boolean(program)}
      onClose={onClose}
      title={program?.title ?? ""}
      subtitle={program ? `${program.focus} · ${program.duration}` : undefined}
    >
      {program && (
        <div className="space-y-4">
          <div className={`rounded-2xl bg-gradient-to-r ${program.gradient} p-4 text-white`}>
            <div className="flex items-center justify-between">
              <span className="text-3xl">{program.emoji}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                {program.tag}
              </span>
            </div>
            <p className="mt-2 text-sm text-white/95">{program.subtitle}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Yang Kamu Dapatkan
            </p>
            {program.highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-line bg-slate-50/70 p-3 text-sm"
              >
                <Icon name="sparkles" className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => toggleActivity(key)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
              joined
                ? "bg-mint-100 text-mint-600"
                : "bg-brand-500 text-white hover:bg-brand-600"
            }`}
          >
            <Icon name={joined ? "check" : "plus"} className="size-4" />
            <span>{joined ? "Sedang Mengikuti Program Ini" : "Mulai Program Ini"}</span>
          </button>
        </div>
      )}
    </SheetModal>
  );
}

const SLOTS = ["Hari ini · 17:00", "Hari ini · 19:30", "Besok · 09:00", "Besok · 13:00"];

export function CounselorModal({
  counselorId,
  onClose,
}: {
  counselorId: string | null;
  onClose: () => void;
}) {
  const counselor = counselors.find((c) => c.id === counselorId);
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[0]);
  const [note, setNote] = useState("");
  const [booked, setBooked] = useState(false);

  return (
    <SheetModal
      open={Boolean(counselor)}
      onClose={() => {
        setBooked(false);
        onClose();
      }}
      title={counselor?.name ?? "Konsultasi Ahli"}
      subtitle={counselor ? `${counselor.role} · ${counselor.experience}` : undefined}
    >
      {counselor && (
        <div className="space-y-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-slate-50 p-3.5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-100 text-3xl">
              {counselor.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                  <Icon name="star" className="size-3.5 text-sun-500" />
                  {counselor.rating} ({counselor.reviews} ulasan)
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    counselor.available
                      ? "bg-mint-100 text-mint-600"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {counselor.available ? "Online Sekarang" : "Jadwal Berikutnya"}
                </span>
              </div>
              <p className="mt-1 text-sm font-extrabold text-brand-700">{counselor.price} / sesi</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {counselor.topics.map((t) => (
                  <span key={t} className="rounded-md bg-white px-2 py-0.5 text-[11px] text-muted border border-line">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {!booked ? (
            <>
              <div>
                <p className="mb-2 text-xs font-semibold text-muted">Pilih Jadwal Sesi (Preview UI)</p>
                <div className="grid grid-cols-2 gap-2">
                  {SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        selectedSlot === slot
                          ? "border-brand-500 bg-brand-50 text-brand-700"
                          : "border-line bg-white text-ink hover:bg-slate-50"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-muted">Keluhan / topik singkat</span>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: sulit tidur 1 minggu terakhir atau bingung mengatur porsi makan..."
                  className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 p-3 text-sm outline-none focus:border-brand-500"
                />
              </label>

              <button
                type="button"
                onClick={() => setBooked(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600"
              >
                <Icon name="chat" className="size-4" />
                <span>Simulasikan Jadwal Konsultasi</span>
              </button>
            </>
          ) : (
            <div className="rounded-2xl border border-mint-500/30 bg-mint-100/60 p-4 text-center">
              <p className="text-sm font-bold text-mint-600">
                Preview Jadwal Terpilih ({selectedSlot})
              </p>
              <p className="mt-1 text-xs text-ink/80">
                Fitur pembayaran &amp; ruang chat real-time siap diaktifkan pada fase evaluasi
                berikutnya bersama {counselor.name}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBooked(false);
                  onClose();
                }}
                className="mt-3 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      )}
    </SheetModal>
  );
}
