"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { Card, ProgressRing, SectionHeader } from "@/components/ui";
import { BmiCalculatorModal, computeBmi } from "@/components/WellnessModals";
import { healthyRecipes, quickMeals, weeklyCalories } from "@/lib/content";
import { predictDietInsights } from "@/lib/dietMl";
import { useApp } from "@/lib/store";
import { GOAL_LABEL, MEAL_LABEL, type MealType } from "@/lib/types";

const MEAL_TYPES: MealType[] = ["sarapan", "makan_siang", "makan_malam", "snack"];

export default function DietPage() {
  const { state, addMeal, removeMeal, addWater, resetWater } = useApp();
  const [mealName, setMealName] = useState("");
  const [mealCal, setMealCal] = useState("");
  const [mealType, setMealType] = useState<MealType>("makan_siang");
  const [bmiOpen, setBmiOpen] = useState(false);

  const totalCalories = state.meals.reduce((sum, item) => sum + item.calories, 0);
  const targetCalories = Math.max(1, state.profile.targetCalories);
  const remaining = targetCalories - totalCalories;
  const calPct = Math.round((totalCalories / targetCalories) * 100);

  const waterTarget = Math.max(1, state.profile.waterTargetMl);
  const waterPct = Math.min(100, Math.round((state.waterMl / waterTarget) * 100));
  const glasses = Math.round(state.waterMl / 250);

  const bmi = computeBmi(state.profile.weightKg, state.profile.heightCm);
  const mlInsight = predictDietInsights({
    weightKg: state.profile.weightKg,
    heightCm: state.profile.heightCm,
    goal: state.profile.goal,
    targetCalories,
    totalCalories,
    waterMl: state.waterMl,
    waterTargetMl: waterTarget,
    meals: state.meals,
    weeklyHistory: weeklyCalories.slice(0, -1).map((d) => d.value),
  });

  // Hitung target makro estimasi seimbang (Karbo 45%, Protein 30%, Lemak 25%)
  const macros = [
    {
      name: "Karbohidrat",
      grams: Math.round((totalCalories * 0.45) / 4),
      target: Math.round((targetCalories * 0.45) / 4),
      color: "bg-brand-500",
    },
    {
      name: "Protein",
      grams: Math.round((totalCalories * 0.3) / 4),
      target: Math.round((targetCalories * 0.3) / 4),
      color: "bg-mint-500",
    },
    {
      name: "Lemak Sehat",
      grams: Math.round((totalCalories * 0.25) / 9),
      target: Math.round((targetCalories * 0.25) / 9),
      color: "bg-sun-500",
    },
  ];

  const chartData = weeklyCalories.map((d, idx) =>
    idx === weeklyCalories.length - 1
      ? { day: "Hari ini", value: totalCalories, target: targetCalories }
      : { ...d, target: targetCalories },
  );
  const maxBar = Math.max(targetCalories + 250, ...chartData.map((d) => d.value));

  const handleAddMeal = (e: FormEvent) => {
    e.preventDefault();
    const cal = Number(mealCal);
    if (!mealName.trim() || !Number.isFinite(cal) || cal <= 0) return;
    addMeal({ name: mealName.trim(), calories: Math.round(cal), type: mealType });
    setMealName("");
    setMealCal("");
  };

  return (
    <div className="space-y-6">
      {/* Header Page */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-100 px-3 py-1 text-xs font-bold text-mint-600">
            <Icon name="salad" className="size-3.5" />
            <span>{GOAL_LABEL[state.profile.goal]}</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
            Program Diet &amp; Nutrisi
          </h1>
          <p className="text-sm text-muted">
            Catat asupan kalori, hidrasi, dan cek BMI dalam satu layar responsif.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBmiOpen(true)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl border border-brand-200 bg-white px-4 py-2.5 text-xs font-bold text-brand-700 shadow-2xs hover:bg-brand-50 sm:self-auto"
        >
          <Icon name="scale" className="size-4" />
          <span>Kalkulator BMI ({bmi.bmi})</span>
        </button>
      </div>

      {/* Prediksi & Rekomendasi Cerdas */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              <Icon name="sparkles" className="size-3.5" />
              <span>Analisis &amp; Prediksi Cerdas</span>
            </span>
            <p className="mt-2 text-sm font-medium text-ink">{mlInsight.recommendation}</p>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-muted">Skor Diet</p>
              <p className="text-base font-extrabold text-brand-700 tabular-nums">
                {mlInsight.adherenceScore}/100
              </p>
              <p className="text-[10px] font-semibold text-muted">{mlInsight.adherenceLabel}</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-muted">Tren Kalori</p>
              <p className="text-base font-extrabold text-ink tabular-nums">
                {mlInsight.emaCalories}
              </p>
              <p className="text-[10px] font-semibold text-muted">kkal/hari</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-muted">Proyeksi 30h</p>
              <p className="text-base font-extrabold text-mint-600 tabular-nums">
                {mlInsight.projectedWeight30d} kg
              </p>
              <p className="text-[10px] font-semibold text-muted">
                ({mlInsight.projectedWeightDelta30d >= 0 ? "+" : ""}
                {mlInsight.projectedWeightDelta30d} kg)
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Ringkasan Kalori & Hidrasi */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProgressRing
              value={totalCalories}
              max={targetCalories}
              size={112}
              stroke={10}
              color={remaining < 0 ? "#ff7a59" : "#14a3bd"}
              label={`${calPct}%`}
              sublabel="Target"
            />
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-muted">Asupan Kalori Hari Ini</p>
                  <p className="text-2xl font-extrabold text-ink tabular-nums">
                    {totalCalories}{" "}
                    <span className="text-sm font-semibold text-muted">
                      / {targetCalories} kkal
                    </span>
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    remaining >= 0
                      ? "bg-brand-50 text-brand-700"
                      : "bg-coral-100 text-coral-600"
                  }`}
                >
                  {remaining >= 0 ? `Sisa ${remaining} kkal` : `Lebih ${Math.abs(remaining)} kkal`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {macros.map((m) => {
                  const pct = Math.min(100, Math.round((m.grams / Math.max(1, m.target)) * 100));
                  return (
                    <div key={m.name} className="rounded-xl bg-slate-50 p-2.5">
                      <p className="text-[11px] font-semibold text-muted">{m.name}</p>
                      <p className="mt-0.5 text-xs font-bold text-ink tabular-nums">
                        {m.grams}g{" "}
                        <span className="font-normal text-muted">/ {m.target}g</span>
                      </p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div className={`h-full rounded-full ${m.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Tracker Hidrasi */}
        <Card className="flex flex-col justify-between p-5 lg:col-span-5" >
          <div id="hidrasi" className="scroll-mt-24">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-muted">Hidrasi Harian</p>
                <p className="mt-0.5 text-2xl font-extrabold text-ink tabular-nums">
                  {state.waterMl}{" "}
                  <span className="text-sm font-semibold text-muted">/ {waterTarget} ml</span>
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-2xl bg-sky-100 text-sky-600">
                <Icon name="droplet" className="size-5" />
              </span>
            </div>

            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-brand-500 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              Setara {glasses} gelas air (250 ml/gelas) · {waterPct}% tercapai
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => addWater(250)}
              className="flex-1 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-sky-700"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => addWater(500)}
              className="flex-1 rounded-xl bg-brand-50 text-brand-700 px-3 py-2.5 text-xs font-bold hover:bg-brand-100"
            >
              +500 ml
            </button>
            <button
              type="button"
              onClick={resetWater}
              className="rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-muted hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </Card>
      </div>

      {/* Meal Logger & Grafik Mingguan */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <SectionHeader
            title="Catat Makanan Hari Ini"
            subtitle="Pilih menu cepat atau input manual"
          />

          {/* Quick-add chips */}
          <div className="mt-3 flex flex-wrap gap-2">
            {quickMeals.map((qm) => (
              <button
                key={qm.name}
                type="button"
                onClick={() => addMeal(qm)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-slate-50 px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50"
              >
                <Icon name="plus" className="size-3.5 text-brand-600" />
                <span>{qm.name}</span>
                <span className="text-muted">({qm.calories})</span>
              </button>
            ))}
          </div>

          {/* Form custom meal */}
          <form onSubmit={handleAddMeal} className="mt-4 grid gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="Nama makanan (mis. Soto ayam tanpa santan)"
              className="rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-brand-500 sm:col-span-5"
            />
            <input
              type="number"
              min={1}
              max={3000}
              value={mealCal}
              onChange={(e) => setMealCal(e.target.value)}
              placeholder="Kalori (kkal)"
              className="rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-brand-500 sm:col-span-3"
            />
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as MealType)}
              aria-label="Waktu makan"
              className="rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-brand-500 sm:col-span-2"
            >
              {MEAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {MEAL_LABEL[t]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-600 sm:col-span-2"
            >
              Tambah
            </button>
          </form>

          {/* Meal List */}
          <div className="mt-5 space-y-2">
            {state.meals.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
                Belum ada makanan tercatat hari ini. Ketuk menu cepat di atas untuk mulai.
              </p>
            ) : (
              state.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-slate-50/50 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{meal.name}</p>
                    <p className="text-xs text-muted">
                      {MEAL_LABEL[meal.type]} · {meal.time}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 tabular-nums">
                      {meal.calories} kkal
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMeal(meal.id)}
                      aria-label={`Hapus ${meal.name}`}
                      className="rounded-lg p-1.5 text-muted hover:bg-coral-100 hover:text-coral-600"
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Grafik Mingguan & BMI Card */}
        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5">
            <SectionHeader
              title="Tren Kalori 7 Hari"
              subtitle={`Target harian ${targetCalories} kkal`}
            />
            <div className="mt-5 flex h-44 items-end justify-between gap-2 pt-4">
              {chartData.map((d) => {
                const heightPct = Math.max(8, Math.round((d.value / maxBar) * 100));
                const over = d.value > d.target;
                return (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-muted tabular-nums">
                      {d.value}
                    </span>
                    <div className="flex h-28 w-full items-end justify-center rounded-xl bg-slate-100/80 p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-300 ${
                          over ? "bg-coral-400" : "bg-brand-500"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-ink">{d.day}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted">Status BMI Saat Ini</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-3xl font-extrabold text-ink">{bmi.bmi}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${bmi.tone}`}>
                    {bmi.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  BB {state.profile.weightKg} kg · TB {state.profile.heightCm} cm · Ideal{" "}
                  {bmi.idealMin}–{bmi.idealMax} kg
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBmiOpen(true)}
                className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
              >
                Ubah
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Resep Sehat Pilihan */}
      <section id="resep" className="space-y-3 scroll-mt-24">
        <SectionHeader
          title="Inspirasi Resep Sehat"
          subtitle="Menu praktis rendah kalori — satu ketuk untuk catat ke log harian"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {healthyRecipes.map((recipe) => (
            <Card key={recipe.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-mint-100 text-2xl">
                    {recipe.emoji}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-ink">
                    {recipe.kcal} kkal
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-ink">{recipe.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-brand-700">
                  {recipe.protein} · {recipe.time}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{recipe.ingredients}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  addMeal({ name: recipe.name, calories: recipe.kcal, type: recipe.type })
                }
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/60 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
              >
                <Icon name="plus" className="size-3.5" />
                <span>Catat ke Log Makanan</span>
              </button>
            </Card>
          ))}
        </div>
      </section>

      <BmiCalculatorModal open={bmiOpen} onClose={() => setBmiOpen(false)} />
    </div>
  );
}
