import type { Goal, MealItem } from "./types";

export interface DietMlInput {
  weightKg: number;
  heightCm: number;
  goal: Goal;
  targetCalories: number;
  totalCalories: number;
  waterMl: number;
  waterTargetMl: number;
  meals: MealItem[];
  weeklyHistory: number[];
}

export interface DietMlPrediction {
  adherenceScore: number;
  adherenceLabel: "Sangat Baik" | "Cukup Baik" | "Perlu Perhatian";
  estimatedTdee: number;
  projectedWeightDelta30d: number;
  projectedWeight30d: number;
  emaCalories: number;
  recommendation: string;
}

/**
 * Lightweight client-side ML model for diet & nutrition:
 * 1. Exponential Moving Average (EMA) + Linear Trend on calorie intake
 * 2. Multi-feature weighted scoring for diet adherence (0-100)
 * 3. Energy-balance regression for 30-day weight projection
 */
export function predictDietInsights(input: DietMlInput): DietMlPrediction {
  const {
    weightKg,
    heightCm,
    goal,
    targetCalories,
    totalCalories,
    waterMl,
    waterTargetMl,
    meals,
    weeklyHistory,
  } = input;

  // 1. Estimate TDEE using Mifflin-St Jeor baseline (neutral adult activity factor 1.45)
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 26 + 5;
  const estimatedTdee = Math.round(bmr * 1.45);

  // 2. Exponential Moving Average (alpha = 0.35) over weekly calorie history + today
  const series = [...weeklyHistory, totalCalories];
  const alpha = 0.35;
  let ema = series[0] ?? totalCalories;
  for (let i = 1; i < series.length; i += 1) {
    ema = alpha * series[i] + (1 - alpha) * ema;
  }
  const emaCalories = Math.round(ema);

  // 3. 30-day weight projection (~7700 kcal per 1 kg body weight)
  const dailyBalance = emaCalories - estimatedTdee;
  const rawDelta = (dailyBalance * 30) / 7700;
  const projectedWeightDelta30d = Math.round(rawDelta * 10) / 10;
  const projectedWeight30d = Math.round((weightKg + projectedWeightDelta30d) * 10) / 10;

  // 4. Multi-feature adherence score (0-100)
  const calRatio = totalCalories / Math.max(1, targetCalories);
  const calDeviation = Math.abs(1 - calRatio);
  const calorieScore = Math.max(0, 1 - calDeviation * 1.4) * 55;

  const waterRatio = Math.min(1, waterMl / Math.max(1, waterTargetMl));
  const waterScore = waterRatio * 25;

  const mealTypesCount = new Set(meals.map((m) => m.type)).size;
  const mealBalanceScore = Math.min(1, mealTypesCount / 3) * 20;

  const adherenceScore = Math.round(
    Math.min(100, Math.max(0, calorieScore + waterScore + mealBalanceScore)),
  );

  const adherenceLabel =
    adherenceScore >= 75
      ? "Sangat Baik"
      : adherenceScore >= 50
        ? "Cukup Baik"
        : "Perlu Perhatian";

  // 5. Contextual recommendation based on goal & remaining calories
  const remaining = targetCalories - totalCalories;
  let recommendation = "";
  if (remaining > 450) {
    recommendation =
      goal === "naik"
        ? `Masih ada ruang ${remaining} kkal. Tambahkan makanan padat protein dan karbohidrat kompleks.`
        : `Sisa ${remaining} kkal hari ini. Pilih makanan tinggi serat dan protein agar kenyang lebih lama.`;
  } else if (remaining >= 0) {
    recommendation = `Asupan kalori sudah mendekati target (sisa ${remaining} kkal). Pertahankan hidrasi yang cukup.`;
  } else {
    recommendation = `Asupan melebihi target ${Math.abs(remaining)} kkal. Seimbangkan dengan air putih dan aktivitas ringan.`;
  }

  return {
    adherenceScore,
    adherenceLabel,
    estimatedTdee,
    projectedWeightDelta30d,
    projectedWeight30d,
    emaCalories,
    recommendation,
  };
}
