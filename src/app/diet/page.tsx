"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { Card, ProgressRing, SectionHeader, SheetModal } from "@/components/ui";
import { BmiCalculatorModal, computeBmi } from "@/components/WellnessModals";
import { quickMeals, weeklyCalories } from "@/lib/content";
import { predictDietInsights, type RecipeCandidate } from "@/lib/dietMl";
import {
  fetchOpenRecipes,
  fetchRecipeDetail,
  getLocalFallbackRecipes,
  RECIPE_CATEGORIES,
  type RecipeCategoryId,
} from "@/lib/recipesApi";
import { useApp } from "@/lib/store";
import { GOAL_LABEL, MEAL_LABEL, type MealItem, type MealType } from "@/lib/types";

const MEAL_TYPES: MealType[] = ["sarapan", "makan_siang", "makan_malam", "snack"];

export default function DietPage() {
  const { state, addMeal, removeMeal, addWater, resetWater } = useApp();
  const [mealName, setMealName] = useState("");
  const [mealCal, setMealCal] = useState("");
  const [mealType, setMealType] = useState<MealType>("makan_siang");
  const [formError, setFormError] = useState<string | null>(null);
  const [mealFilter, setMealFilter] = useState<MealType | "all">("all");
  const [bmiOpen, setBmiOpen] = useState(false);
  const [currentHour, setCurrentHour] = useState(12);

  useEffect(() => {
    setCurrentHour(new Date().getHours());
  }, []);

  // Toast & Undo state
  const [toast, setToast] = useState<{ text: string; undoMeal?: MealItem } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open API recipes state
  const [recipeCat, setRecipeCat] = useState<RecipeCategoryId>("Vegetarian");
  const [recipeQuery, setRecipeQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [recipes, setRecipes] = useState<RecipeCandidate[]>(() => getLocalFallbackRecipes());
  const [recipesLoading, setRecipesLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  // Recipe detail modal
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeCandidate | null>(null);
  const [recipeDetail, setRecipeDetail] = useState<{
    ingredients: string;
    instructions: string;
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const showToast = (text: string, undoMeal?: MealItem) => {
    setToast({ text, undoMeal });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Fetch healthy recipes from Open API
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setRecipesLoading(true);
      try {
        const list = await fetchOpenRecipes(recipeCat, searchTerm, controller.signal);
        if (!active) return;
        if (list.length > 0) {
          setRecipes(list);
          setUsingFallback(false);
        } else if (searchTerm) {
          setRecipes([]);
          setUsingFallback(false);
        } else {
          setRecipes(getLocalFallbackRecipes());
          setUsingFallback(true);
        }
      } catch (err) {
        if (!active || (err instanceof Error && err.name === "AbortError")) return;
        setRecipes(getLocalFallbackRecipes());
        setUsingFallback(true);
      } finally {
        if (active) setRecipesLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [recipeCat, searchTerm]);

  const handleOpenRecipeDetail = async (recipe: RecipeCandidate) => {
    setSelectedRecipe(recipe);
    if (recipe.source === "local") {
      setRecipeDetail({
        ingredients: recipe.ingredients ?? "Bahan segar pilihan",
        instructions: "Siapkan seluruh bahan, olah dengan sedikit minyak atau kukus/panggang hingga matang.",
      });
      return;
    }

    setRecipeDetail(null);
    setDetailLoading(true);
    try {
      const detail = await fetchRecipeDetail(recipe.id);
      setRecipeDetail(
        detail ?? {
          ingredients: recipe.ingredients ?? "Bahan segar pilihan",
          instructions: "Olah bahan sesuai selera dengan metode masak rendah minyak.",
        },
      );
    } catch {
      setRecipeDetail({
        ingredients: recipe.ingredients ?? "Bahan segar pilihan",
        instructions: "Olah bahan sesuai selera dengan metode masak rendah minyak.",
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const totalCalories = state.meals.reduce((sum, item) => sum + item.calories, 0);
  const targetCalories = Math.max(1, state.profile.targetCalories);
  const remaining = targetCalories - totalCalories;
  const calPct = Math.round((totalCalories / targetCalories) * 100);

  const waterTarget = Math.max(1, state.profile.waterTargetMl);
  const waterPct = Math.min(100, Math.round((state.waterMl / waterTarget) * 100));
  const glasses = Math.round(state.waterMl / 250);

  const bmi = computeBmi(state.profile.weightKg, state.profile.heightCm);

  const mlCandidates = useMemo<RecipeCandidate[]>(() => {
    const quickAsCandidates: RecipeCandidate[] = quickMeals.map((qm, i) => ({
      id: `qm-${i}`,
      name: qm.name,
      kcal: qm.calories,
      proteinGrams: qm.calories >= 400 ? 28 : 14,
      category: "Menu Cepat",
      type: qm.type,
      source: "local",
    }));
    const merged = [...recipes, ...quickAsCandidates];
    const seen = new Set<string>();
    return merged.filter((item) => {
      const key = item.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [recipes]);

  const mlInsight = useMemo(
    () =>
      predictDietInsights({
        weightKg: state.profile.weightKg,
        heightCm: state.profile.heightCm,
        goal: state.profile.goal,
        targetCalories,
        totalCalories,
        waterMl: state.waterMl,
        waterTargetMl: waterTarget,
        meals: state.meals,
        weeklyHistory: weeklyCalories.slice(0, -1).map((d) => d.value),
        candidates: mlCandidates,
        currentHour,
      }),
    [
      state.profile.weightKg,
      state.profile.heightCm,
      state.profile.goal,
      targetCalories,
      totalCalories,
      state.waterMl,
      waterTarget,
      state.meals,
      mlCandidates,
      currentHour,
    ],
  );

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

  const filteredMeals =
    mealFilter === "all" ? state.meals : state.meals.filter((m) => m.type === mealFilter);

  const handleQuickAddMeal = (meal: { name: string; calories: number; type: MealType }) => {
    addMeal(meal);
    showToast(`"${meal.name}" (+${meal.calories} kkal) dicatat.`);
  };

  const handleAddMeal = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = mealName.trim();
    const cal = Number(mealCal);
    if (!trimmed) {
      setFormError("Masukkan nama makanan terlebih dahulu.");
      return;
    }
    if (!Number.isFinite(cal) || cal <= 0 || cal > 5000) {
      setFormError("Masukkan jumlah kalori antara 1–5000 kkal.");
      return;
    }
    setFormError(null);
    addMeal({ name: trimmed, calories: Math.round(cal), type: mealType });
    showToast(`"${trimmed}" (+${Math.round(cal)} kkal) dicatat.`);
    setMealName("");
    setMealCal("");
  };

  const handleRemoveMeal = (meal: MealItem) => {
    removeMeal(meal.id);
    showToast(`"${meal.name}" dihapus dari log.`, meal);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchTerm(recipeQuery.trim());
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-xs font-semibold text-white shadow-lg sm:bottom-6"
        >
          <span>{toast.text}</span>
          {toast.undoMeal && (
            <button
              type="button"
              onClick={() => {
                if (toast.undoMeal) {
                  addMeal({
                    name: toast.undoMeal.name,
                    calories: toast.undoMeal.calories,
                    type: toast.undoMeal.type,
                  });
                }
                setToast(null);
              }}
              className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-brand-200 hover:bg-white/25"
            >
              Urungkan
            </button>
          )}
        </div>
      )}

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
            Catat asupan kalori, hidrasi, dan cek analisis cerdas dalam satu layar.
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

      {/* Analisis & Rekomendasi Cerdas (Multi-Model ML) */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                <Icon name="sparkles" className="size-3.5" />
                <span>Analisis &amp; Prediksi Cerdas</span>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  mlInsight.riskLevel === "Rendah"
                    ? "bg-mint-100 text-mint-600"
                    : mlInsight.riskLevel === "Sedang"
                      ? "bg-sun-100 text-amber-800"
                      : "bg-coral-100 text-coral-600"
                }`}
              >
                Risiko Deviasi: {mlInsight.riskLevel} ({mlInsight.riskProbability}%)
              </span>
            </div>
            <p className="text-sm font-medium text-ink">{mlInsight.insightSummary}</p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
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
              <p className="text-[10px] font-semibold text-muted">
                {mlInsight.trendDirection} ({mlInsight.regressionSlope >= 0 ? "+" : ""}
                {mlInsight.regressionSlope}/hr)
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-muted">Estimasi TDEE</p>
              <p className="text-base font-extrabold text-ink tabular-nums">
                {mlInsight.estimatedTdee}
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

        {/* Top 3 Rekomendasi Menu Cerdas */}
        {mlInsight.topRecommendations.length > 0 && (
          <div className="mt-4 border-t border-line pt-3.5">
            <p className="text-xs font-bold text-muted">
              Rekomendasi Paling Cocok Sekarang ({MEAL_LABEL[mlInsight.recommendedMealType]})
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {mlInsight.topRecommendations.map(({ recipe, matchScore, reason }) => (
                <div
                  key={recipe.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-slate-50/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">{recipe.name}</p>
                    <p className="truncate text-[11px] text-muted">
                      {recipe.kcal} kkal · {matchScore}% cocok · {reason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickAddMeal({
                        name: recipe.name,
                        calories: recipe.kcal,
                        type: mlInsight.recommendedMealType,
                      })
                    }
                    className="shrink-0 rounded-lg bg-brand-500 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-600"
                  >
                    + Catat
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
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
        <Card className="flex flex-col justify-between p-5 lg:col-span-5">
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
              onClick={() => {
                addWater(250);
                showToast("+250 ml air dicatat.");
              }}
              className="flex-1 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-sky-700"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => {
                addWater(500);
                showToast("+500 ml air dicatat.");
              }}
              className="flex-1 rounded-xl bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
            >
              +500 ml
            </button>
            <button
              type="button"
              onClick={() => addWater(-250)}
              disabled={state.waterMl <= 0}
              className="rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-muted hover:bg-slate-50 disabled:opacity-40"
            >
              -250
            </button>
            <button
              type="button"
              onClick={() => {
                resetWater();
                showToast("Log air hari ini direset.");
              }}
              disabled={state.waterMl <= 0}
              className="rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-muted hover:bg-slate-50 disabled:opacity-40"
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
                onClick={() => handleQuickAddMeal(qm)}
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
              onChange={(e) => {
                setMealName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Nama makanan (mis. Soto ayam tanpa santan)"
              className="rounded-xl border border-line bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-brand-500 sm:col-span-5"
            />
            <input
              type="number"
              min={1}
              max={5000}
              value={mealCal}
              onChange={(e) => {
                setMealCal(e.target.value);
                if (formError) setFormError(null);
              }}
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
          {formError && <p className="mt-1.5 text-xs font-semibold text-coral-600">{formError}</p>}

          {/* Filter tabs waktu makan */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMealFilter("all")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                mealFilter === "all"
                  ? "bg-brand-500 text-white"
                  : "bg-slate-100 text-muted hover:bg-slate-200"
              }`}
            >
              Semua ({state.meals.length})
            </button>
            {MEAL_TYPES.map((t) => {
              const count = state.meals.filter((m) => m.type === t).length;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMealFilter(t)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    mealFilter === t
                      ? "bg-brand-500 text-white"
                      : "bg-slate-100 text-muted hover:bg-slate-200"
                  }`}
                >
                  {MEAL_LABEL[t]} ({count})
                </button>
              );
            })}
          </div>

          {/* Meal List */}
          <div className="mt-3 space-y-2">
            {filteredMeals.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
                {mealFilter === "all"
                  ? "Belum ada makanan tercatat hari ini. Ketuk menu cepat di atas untuk mulai."
                  : `Belum ada catatan untuk ${MEAL_LABEL[mealFilter]}.`}
              </p>
            ) : (
              filteredMeals.map((meal) => (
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
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 tabular-nums">
                      {meal.calories} kkal
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMeal(meal)}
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

      {/* Resep Sehat Pilihan (Open API + Fallback) */}
      <section id="resep" className="space-y-3 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            title="Inspirasi Resep Sehat"
            subtitle={
              usingFallback
                ? "Menampilkan resep pilihan lokal (mode offline)"
                : "Cari menu atau pilih kategori — klik resep untuk lihat cara buat"
            }
          />
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="search"
              value={recipeQuery}
              onChange={(e) => setRecipeQuery(e.target.value)}
              placeholder="Cari resep (mis. Salmon, Salad)..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs outline-none focus:border-brand-500 sm:w-56"
            />
            <button
              type="submit"
              className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-600"
            >
              Cari
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {RECIPE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSearchTerm("");
                setRecipeQuery("");
                setRecipeCat(cat.id);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                recipeCat === cat.id && !searchTerm
                  ? "bg-brand-500 text-white"
                  : "border border-line bg-white text-muted hover:bg-slate-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {recipesLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} className="h-56 animate-pulse bg-slate-100 p-4">
                <div className="h-full" />
              </Card>
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted">
            Resep untuk kata kunci &ldquo;{searchTerm}&rdquo; tidak ditemukan. Coba kata lain atau
            pilih kategori di atas.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="flex flex-col justify-between overflow-hidden p-4">
                <div>
                  <button
                    type="button"
                    onClick={() => void handleOpenRecipeDetail(recipe)}
                    className="group block w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {recipe.image ? (
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          loading="lazy"
                          className="size-14 rounded-2xl object-cover ring-1 ring-line"
                        />
                      ) : (
                        <span className="grid size-12 place-items-center rounded-2xl bg-mint-100 text-2xl">
                          {recipe.emoji ?? "🥗"}
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-ink">
                        {recipe.kcal} kkal
                      </span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-sm font-bold text-ink group-hover:text-brand-700">
                      {recipe.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-brand-700">
                      ~{recipe.proteinGrams}g protein · {recipe.time ?? "20 mnt"}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                      {recipe.ingredients}
                    </p>
                  </button>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleOpenRecipeDetail(recipe)}
                    className="rounded-xl border border-line px-3 py-2 text-xs font-semibold text-muted hover:bg-slate-50"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickAddMeal({
                        name: recipe.name,
                        calories: recipe.kcal,
                        type: recipe.type,
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/60 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
                  >
                    <Icon name="plus" className="size-3.5" />
                    <span>Catat</span>
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Modal Detail Resep */}
      <SheetModal
        open={Boolean(selectedRecipe)}
        onClose={() => setSelectedRecipe(null)}
        title={selectedRecipe?.name ?? "Detail Resep"}
      >
        {selectedRecipe && (
          <div className="space-y-4">
            {selectedRecipe.image && (
              <img
                src={selectedRecipe.image}
                alt={selectedRecipe.name}
                className="h-44 w-full rounded-2xl object-cover"
              />
            )}
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">
                {selectedRecipe.kcal} kkal
              </span>
              <span className="rounded-full bg-mint-100 px-3 py-1 text-mint-600">
                ~{selectedRecipe.proteinGrams}g protein
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-muted">
                {selectedRecipe.category}
              </span>
            </div>

            {detailLoading ? (
              <div className="space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                <div className="h-20 w-full animate-pulse rounded bg-slate-100" />
              </div>
            ) : (
              <>
                <div>
                  <p className="text-xs font-bold text-ink">Bahan Utama</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {recipeDetail?.ingredients ?? selectedRecipe.ingredients}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-ink">Cara Membuat</p>
                  <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-line text-xs leading-relaxed text-muted">
                    {recipeDetail?.instructions}
                  </p>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                handleQuickAddMeal({
                  name: selectedRecipe.name,
                  calories: selectedRecipe.kcal,
                  type: selectedRecipe.type,
                });
                setSelectedRecipe(null);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-xs font-bold text-white hover:bg-brand-600"
            >
              <Icon name="plus" className="size-4" />
              <span>Catat ke Log Makanan ({selectedRecipe.kcal} kkal)</span>
            </button>
          </div>
        )}
      </SheetModal>

      <BmiCalculatorModal open={bmiOpen} onClose={() => setBmiOpen(false)} />
    </div>
  );
}
