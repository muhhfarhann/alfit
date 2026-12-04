"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { Icon } from "./icons";
import { MOOD_META, type Mood } from "@/lib/types";

const MOODS: Mood[] = ["great", "good", "okay", "low", "bad"];

export function MoodPicker({
  selectedMood,
  onSelect,
}: {
  selectedMood?: Mood;
  onSelect: (mood: Mood) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {MOODS.map((m) => {
        const meta = MOOD_META[m];
        const selected = selectedMood === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => onSelect(m)}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition ${
              selected
                ? "border-brand-500 bg-brand-50 shadow-xs"
                : "border-line bg-slate-50/70 hover:bg-slate-100"
            }`}
          >
            <span className="text-2xl sm:text-3xl">{meta.emoji}</span>
            <span className="text-[10px] font-semibold text-ink sm:text-xs">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-white shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted sm:text-sm">{subtitle}</p>}
      </div>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 sm:text-sm"
        >
          <span>{actionLabel}</span>
          <Icon name="chevron-right" className="size-4" />
        </Link>
      )}
      {onAction && actionLabel && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 sm:text-sm"
        >
          <span>{actionLabel}</span>
          <Icon name="chevron-right" className="size-4" />
        </button>
      )}
    </div>
  );
}

export function ProgressRing({
  value,
  max,
  size = 84,
  stroke = 8,
  color = "#14a3bd",
  trackColor = "#e8eef3",
  label,
  sublabel,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label: string;
  sublabel?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-sm font-extrabold text-ink">{label}</span>
        {sublabel && <span className="text-[10px] font-medium text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}

export function SheetModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onClose);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onClose);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 animate-fade-up safe-bottom`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-ink">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-muted sm:text-sm">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-muted hover:bg-slate-200 hover:text-ink"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
