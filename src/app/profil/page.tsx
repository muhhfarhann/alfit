"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { usePwa } from "@/components/PwaManager";
import { Card, SectionHeader } from "@/components/ui";
import { computeBmi, recommendCalories } from "@/components/WellnessModals";
import { useApp } from "@/lib/store";
import { GOAL_LABEL, type Goal } from "@/lib/types";

function ProfileForm() {
  const { state, updateProfile } = useApp();
  const [name, setName] = useState(state.profile.name);
  const [goal, setGoal] = useState<Goal>(state.profile.goal);
  const [weightKg, setWeightKg] = useState(String(state.profile.weightKg));
  const [heightCm, setHeightCm] = useState(String(state.profile.heightCm));
  const [targetCalories, setTargetCalories] = useState(String(state.profile.targetCalories));
  const [waterTargetMl, setWaterTargetMl] = useState(String(state.profile.waterTargetMl));
  const [savedNotice, setSavedNotice] = useState(false);

  const clampNum = (val: string, min: number, max: number, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n) || val.trim() === "") return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  };

  const handleAutoCalorie = () => {
    const w = clampNum(weightKg, 30, 220, state.profile.weightKg);
    const h = clampNum(heightCm, 110, 230, state.profile.heightCm);
    setTargetCalories(String(recommendCalories(w, h, goal)));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextWeight = clampNum(weightKg, 30, 220, state.profile.weightKg);
    const nextHeight = clampNum(heightCm, 110, 230, state.profile.heightCm);
    const nextCal = clampNum(targetCalories, 1000, 5000, state.profile.targetCalories);
    const nextWater = clampNum(waterTargetMl, 1000, 5000, state.profile.waterTargetMl);

    setWeightKg(String(nextWeight));
    setHeightCm(String(nextHeight));
    setTargetCalories(String(nextCal));
    setWaterTargetMl(String(nextWater));

    updateProfile({
      name: name.trim() || "Sahabat AllFit",
      goal,
      weightKg: nextWeight,
      heightCm: nextHeight,
      targetCalories: nextCal,
      waterTargetMl: nextWater,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold text-muted">Nama Panggilan</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-brand-500"
          />
        </label>

        <div>
          <span className="text-xs font-semibold text-muted">Tujuan Utama</span>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {(["turun", "jaga", "naik"] as Goal[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGoal(g)}
                className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                  goal === g
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-muted hover:bg-slate-50"
                }`}
              >
                {g === "turun" ? "Turun BB" : g === "jaga" ? "Jaga BB" : "Naik BB"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="block">
          <span className="text-xs font-semibold text-muted">Berat (kg)</span>
          <input
            type="number"
            min={30}
            max={220}
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            onBlur={() => setWeightKg(String(clampNum(weightKg, 30, 220, state.profile.weightKg)))}
            className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm font-bold outline-none focus:border-brand-500"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted">Tinggi (cm)</span>
          <input
            type="number"
            min={110}
            max={230}
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            onBlur={() => setHeightCm(String(clampNum(heightCm, 110, 230, state.profile.heightCm)))}
            className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm font-bold outline-none focus:border-brand-500"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted">Target Kalori</span>
          <input
            type="number"
            min={1000}
            max={5000}
            step={50}
            value={targetCalories}
            onChange={(e) => setTargetCalories(e.target.value)}
            onBlur={() =>
              setTargetCalories(String(clampNum(targetCalories, 1000, 5000, state.profile.targetCalories)))
            }
            className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm font-bold outline-none focus:border-brand-500"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted">Target Air (ml)</span>
          <input
            type="number"
            min={1000}
            max={5000}
            step={250}
            value={waterTargetMl}
            onChange={(e) => setWaterTargetMl(e.target.value)}
            onBlur={() =>
              setWaterTargetMl(String(clampNum(waterTargetMl, 1000, 5000, state.profile.waterTargetMl)))
            }
            className="mt-1 w-full rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm font-bold outline-none focus:border-brand-500"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleAutoCalorie}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-ink hover:bg-slate-100"
        >
          <Icon name="sparkles" className="size-4 text-brand-600" />
          <span>Hitung Saran Kalori Otomatis</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-600"
        >
          <Icon name="check" className="size-4" />
          <span>{savedNotice ? "Perubahan Tersimpan!" : "Simpan Profil"}</span>
        </button>
      </div>
    </form>
  );
}

export default function ProfilPage() {
  const { state, hydrated, sync, uid, retrySync, resetDemo } = useApp();
  const { canInstall, isIos, isStandalone, installApp } = usePwa();
  const [confirmReset, setConfirmReset] = useState(false);

  const bmi = computeBmi(state.profile.weightKg, state.profile.heightCm);
  const initial = (state.profile.name.trim()[0] || "A").toUpperCase();

  const syncInfo = {
    local: { label: "Penyimpanan Lokal", tone: "bg-slate-100 text-slate-700" },
    sync: { label: "Menyinkronkan ke Firebase...", tone: "bg-sun-100 text-amber-800" },
    synced: { label: "Tersinkron ke Firebase", tone: "bg-mint-100 text-mint-600" },
    offline: { label: "Mode Offline (Lokal Aktif)", tone: "bg-coral-100 text-coral-600" },
  }[sync];

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `allfit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Kartu Profil */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-brand-600 to-teal-600 p-5 text-white sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-2xl font-extrabold backdrop-blur-xs">
                {initial}
              </span>
              <div>
                <h1 className="text-xl font-extrabold sm:text-2xl">{state.profile.name}</h1>
                <p className="text-xs text-white/90 sm:text-sm">
                  {GOAL_LABEL[state.profile.goal]} · BMI {bmi.bmi} ({bmi.category})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
                <Icon name="flame" className="size-4" />
                <span>Streak {state.profile.streak} hari</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
                <Icon name="book" className="size-4" />
                <span>{state.journals.length} Jurnal</span>
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <SectionHeader
            title="Target &amp; Data Diri"
            subtitle="Perubahan langsung tersimpan lokal dan tersinkron ke Firestore"
          />
          {hydrated ? (
            <ProfileForm key={`${uid ?? "local"}-${state.profile.name}-${state.profile.targetCalories}`} />
          ) : (
            <div className="mt-4 h-40 animate-pulse rounded-2xl bg-slate-100" />
          )}
        </div>
      </Card>

      {/* Firebase Sync & PWA Status */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <div id="sync" className="scroll-mt-24">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-ink">Sinkronisasi Firebase</h2>
                <p className="text-xs text-muted">
                  Anonymous Auth + Cloud Firestore (`users/{uid ? `${uid.slice(0, 8)}...` : "menunggu"}`)
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${syncInfo.tone}`}>
                {syncInfo.label}
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-slate-50/70 p-3.5 text-xs text-muted space-y-1.5">
              <p>
                <strong className="text-ink">Device UID:</strong>{" "}
                <span className="font-mono break-all">{uid ?? "Belum terhubung (mode lokal)"}</span>
              </p>
              <p>
                Saat ini aplikasi memakai <strong>Anonymous Auth</strong> agar pengunjung bisa
                langsung mencoba semua fitur tanpa form login. Login Google/Email dapat
                ditambahkan di fase berikutnya.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void retrySync()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-600"
              >
                <Icon name="refresh" className="size-3.5" />
                <span>Sinkronkan Ulang</span>
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink hover:bg-slate-50"
              >
                <Icon name="download" className="size-3.5" />
                <span>Unduh Backup JSON</span>
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="rounded-xl border border-coral-400/50 px-3.5 py-2 text-xs font-bold text-coral-600 hover:bg-coral-100/50"
                >
                  Reset Data Demo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setConfirmReset(false);
                  }}
                  className="rounded-xl bg-coral-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  Konfirmasi Reset
                </button>
              )}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-ink">Status Aplikasi PWA</h2>
                <p className="text-xs text-muted">
                  Install ke layar utama untuk pengalaman layaknya aplikasi native
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isStandalone
                    ? "bg-mint-100 text-mint-600"
                    : "bg-brand-50 text-brand-700"
                }`}
              >
                {isStandalone ? "Terpasang (Standalone)" : "Mode Browser"}
              </span>
            </div>

            <ul className="mt-4 space-y-2 text-xs text-ink/85">
              <li className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                <Icon name="check" className="size-4 text-mint-600" />
                <span>Manifest &amp; ikon PWA siap untuk Android, iOS, dan Desktop</span>
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                <Icon name="check" className="size-4 text-mint-600" />
                <span>Service Worker aktif untuk caching aset &amp; dukungan offline</span>
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                <Icon name="check" className="size-4 text-mint-600" />
                <span>Responsif otomatis: Bottom Bar di HP, Top Nav di Tablet/Desktop</span>
              </li>
            </ul>
          </div>

          <div className="mt-4">
            {isStandalone ? (
              <p className="rounded-xl bg-mint-100/70 p-3 text-xs font-semibold text-mint-600">
                Aplikasi sudah terpasang di perangkat ini.
              </p>
            ) : canInstall ? (
              <button
                type="button"
                onClick={() => void installApp()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-xs font-bold text-white hover:bg-brand-600"
              >
                <Icon name="download" className="size-4" />
                <span>Install AllFit ke Perangkat</span>
              </button>
            ) : isIos ? (
              <p className="rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-800">
                Untuk iPhone/iPad (Safari): ketuk ikon <strong>Bagikan (Share)</strong> di bilah
                bawah lalu pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
              </p>
            ) : (
              <p className="rounded-xl bg-slate-100 p-3 text-xs text-muted">
                Di Chrome/Edge, gunakan menu browser atau ikon install di bilah alamat untuk
                memasang AllFit sebagai PWA.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
