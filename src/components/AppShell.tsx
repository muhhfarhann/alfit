"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "./icons";
import { usePwa } from "./PwaManager";
import { useApp } from "@/lib/store";

const NAV_ITEMS: { href: string; label: string; shortLabel: string; icon: IconName }[] = [
  { href: "/", label: "Beranda", shortLabel: "Beranda", icon: "home" },
  { href: "/diet", label: "Program Diet", shortLabel: "Diet", icon: "salad" },
  { href: "/mental", label: "Mental Health", shortLabel: "Mental", icon: "brain" },
  { href: "/profil", label: "Profil", shortLabel: "Profil", icon: "user" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, sync, today } = useApp();
  const {
    canInstall,
    isIos,
    isStandalone,
    isOffline,
    updateReady,
    bannerDismissed,
    installApp,
    dismissBanner,
    applyUpdate,
  } = usePwa();

  const [notifPathname, setNotifPathname] = useState<string | null>(null);
  const notifOpen = notifPathname === pathname;

  const caloriesToday = state.meals.reduce((sum, item) => sum + item.calories, 0);
  const waterDone = state.waterMl >= state.profile.waterTargetMl;
  const moodLogged = Boolean(today && state.moods[today]);

  const syncBadge = {
    local: { text: "Lokal", dot: "bg-slate-400", pill: "bg-slate-100 text-slate-600" },
    sync: { text: "Menyimpan...", dot: "bg-sun-500 animate-pulse", pill: "bg-sun-100 text-amber-800" },
    synced: { text: "Cloud Sync", dot: "bg-mint-500", pill: "bg-mint-100 text-mint-600" },
    offline: { text: "Offline", dot: "bg-coral-500", pill: "bg-coral-100 text-coral-600" },
  }[sync];

  const initial = (state.profile.name.trim()[0] || "A").toUpperCase();

  return (
    <div className="min-h-dvh flex flex-col bg-[#f6f9fb] text-ink">
      {/* Sticky Halodoc-style Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 safe-top">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
              <Icon name="heart" className="size-5" strokeWidth={2.2} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-ink">
                All<span className="text-brand-600">Fit</span>
              </span>
              <span className="block text-[11px] font-medium text-muted">
                Diet &amp; Mental Health
              </span>
            </span>
          </Link>

          {/* Desktop & Tablet Navigation */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors ${
                    active
                      ? "bg-brand-50 font-semibold text-brand-700"
                      : "font-medium text-muted hover:bg-slate-100 hover:text-ink"
                  }`}
                >
                  <Icon name={item.icon} className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Status & Actions */}
          <div className="flex items-center gap-2">
            {/* Sync Badge */}
            <Link
              href="/profil#sync"
              title="Status sinkronisasi Firebase"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${syncBadge.pill}`}
            >
              <span className={`size-2 rounded-full ${syncBadge.dot}`} />
              <span>{syncBadge.text}</span>
            </Link>

            {/* Streak Pill */}
            <div className="inline-flex items-center gap-1 rounded-full bg-coral-100 px-2.5 py-1 text-xs font-bold text-coral-600">
              <Icon name="flame" className="size-3.5" />
              <span>{state.profile.streak} hr</span>
            </div>

            {/* Install CTA on Desktop/Android when available */}
            {canInstall && !isStandalone && (
              <button
                type="button"
                onClick={() => void installApp()}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600"
              >
                <Icon name="download" className="size-3.5" />
                <span>Install App</span>
              </button>
            )}

            {/* Quick Notifications / Reminders */}
            <div className="relative">
              <button
                type="button"
                aria-label="Pengingat harian"
                aria-expanded={notifOpen}
                onClick={() => setNotifPathname((prev) => (prev === pathname ? null : pathname))}
                className="relative grid size-9 place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-slate-50"
              >
                <Icon name="bell" className="size-4" />
                {(!waterDone || !moodLogged) && (
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-coral-500" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-white p-3.5 shadow-lg z-50 animate-fade-up">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">
                      Pengingat Hari Ini
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotifPathname(null)}
                      className="rounded-lg p-1 text-muted hover:bg-slate-100"
                      aria-label="Tutup"
                    >
                      <Icon name="x" className="size-3.5" />
                    </button>
                  </div>
                  <ul className="space-y-2 text-xs">
                    <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                      <span className="mt-0.5 text-brand-600">
                        <Icon name="flame" className="size-4" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">
                          Asupan kalori {caloriesToday} / {state.profile.targetCalories} kkal
                        </p>
                        <p className="text-muted">Catat makan malam sebelum pukul 20.00.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                      <span className="mt-0.5 text-sky-600">
                        <Icon name="droplet" className="size-4" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">
                          {waterDone
                            ? "Target hidrasi hari ini tercapai!"
                            : `Butuh ${Math.max(0, state.profile.waterTargetMl - state.waterMl)} ml lagi`}
                        </p>
                        <p className="text-muted">Hidrasi cukup bantu fokus &amp; kontrol lapar.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                      <span className="mt-0.5 text-sun-500">
                        <Icon name="smile" className="size-4" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">
                          {moodLogged ? "Mood hari ini sudah tercatat" : "Belum check-in mood hari ini"}
                        </p>
                        <p className="text-muted">Luangkan 1 menit untuk refleksi pikiranmu.</p>
                      </div>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Avatar Profile link on Desktop */}
            <Link
              href="/profil"
              className="hidden sm:grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 ring-2 ring-white transition hover:bg-brand-200"
              aria-label="Buka profil"
            >
              {initial}
            </Link>
          </div>
        </div>

        {/* Offline / PWA Update Strip */}
        {(isOffline || updateReady) && (
          <div className="border-t border-line bg-brand-50/90 px-4 py-2 text-xs">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
              {updateReady ? (
                <>
                  <span className="font-medium text-brand-800">
                    Versi terbaru AllFit tersedia.
                  </span>
                  <button
                    type="button"
                    onClick={applyUpdate}
                    className="rounded-full bg-brand-600 px-3 py-1 font-semibold text-white"
                  >
                    Perbarui
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2 text-coral-600 font-medium">
                  <Icon name="wifi-off" className="size-3.5" />
                  <span>Mode offline aktif — perubahan tersimpan lokal dan siap sinkron.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-4 sm:px-6 md:pb-12 md:pt-6">
        {/* Optional PWA Install Hint Banner */}
        {!isStandalone && !bannerDismissed && (canInstall || isIos) && (
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 via-white to-mint-100/50 p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500 text-white">
                <Icon name="smartphone" className="size-5" />
              </span>
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-ink">Pasang AllFit di Layar Utama</p>
                <p className="text-muted">
                  {isIos
                    ? "Di Safari, ketuk ikon Bagikan lalu pilih 'Tambah ke Layar Utama' untuk akses cepat & offline."
                    : "Akses cepat seperti aplikasi native dan tetap jalan saat sinyal lemah."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              {canInstall && (
                <button
                  type="button"
                  onClick={() => void installApp()}
                  className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  Install Sekarang
                </button>
              )}
              <button
                type="button"
                onClick={dismissBanner}
                className="rounded-xl px-2.5 py-2 text-xs font-medium text-muted hover:bg-slate-100"
              >
                Nanti
              </button>
            </div>
          </div>
        )}

        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur safe-bottom md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[11px] transition-colors ${
                  active ? "font-bold text-brand-600" : "font-medium text-muted"
                }`}
              >
                <span
                  className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${
                    active ? "bg-brand-100 text-brand-700" : "bg-transparent"
                  }`}
                >
                  <Icon name={item.icon} className="size-5" strokeWidth={active ? 2.2 : 1.8} />
                </span>
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
