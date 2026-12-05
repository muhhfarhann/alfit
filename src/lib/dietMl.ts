import type { Goal, MealItem, MealType } from "./types";

export interface RecipeCandidate {
  id: string;
  name: string;
  kcal: number;
  proteinGrams: number;
  category: string;
  type: MealType;
  image?: string;
  emoji?: string;
  time?: string;
  ingredients?: string;
  instructions?: string;
  source: "api" | "local";
}

export interface ScoredRecipe {
  recipe: RecipeCandidate;
  matchScore: number; // 0 - 100
  reason: string;
}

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
  candidates: RecipeCandidate[];
  currentHour?: number;
}

export interface DietMlPrediction {
  adherenceScore: number;
  adherenceLabel: "Sangat Baik" | "Cukup Baik" | "Perlu Perhatian";
  riskProbability: number; // 0 - 100% from logistic sigmoid
  riskLevel: "Rendah" | "Sedang" | "Tinggi";
  estimatedTdee: number;
  emaCalories: number;
  regressionSlope: number; // kcal/day trend via OLS
  trendDirection: "Naik" | "Stabil" | "Turun";
  projectedWeightDelta30d: number;
  projectedWeight30d: number;
  recommendedMealType: MealType;
  topRecommendations: ScoredRecipe[];
  insightSummary: string;
}

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function inferMealTypeByHour(hour: number): MealType {
  if (hour >= 5 && hour < 10) return "sarapan";
  if (hour >= 10 && hour < 15) return "makan_siang";
  if (hour >= 15 && hour < 18) return "snack";
  return "makan_malam";
}

/**
 * Multi-model client-side ML engine for Diet & Nutrition:
 * 1. Ordinary Least Squares (OLS) Linear Regression + EMA on 7-day calorie series
 * 2. Logistic Sigmoid Classifier for diet deviation / surplus-deficit risk
 * 3. Cosine-Similarity Content-Based Recommender for personalized meal matching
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
    candidates,
    currentHour = 12,
  } = input;

  // 1. Basal & TDEE estimation (Mifflin-St Jeor)
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 26 + 5;
  const estimatedTdee = Math.round(bmr * 1.45);

  // 2. Time-series analysis: EMA (alpha=0.35) + OLS Linear Regression
  const series = [...weeklyHistory, totalCalories];
  const alpha = 0.35;
  let ema = series[0] ?? totalCalories;
  for (let i = 1; i < series.length; i += 1) {
    ema = alpha * series[i] + (1 - alpha) * ema;
  }
  const emaCalories = Math.round(ema);

  const n = series.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += i;
    sumY += series[i];
    sumXY += i * series[i];
    sumXX += i * i;
  }
  const denom = n * sumXX - sumX * sumX;
  const regressionSlope = denom === 0 ? 0 : Math.round((n * sumXY - sumX * sumY) / denom);
  const trendDirection: "Naik" | "Stabil" | "Turun" =
    regressionSlope > 25 ? "Naik" : regressionSlope < -25 ? "Turun" : "Stabil";

  // 3. 30-day weight projection combining EMA + damped regression trend
  const projectedDailyCal = emaCalories + regressionSlope * 1.5;
  const dailyBalance = projectedDailyCal - estimatedTdee;
  const projectedWeightDelta30d = Math.round(((dailyBalance * 30) / 7700) * 10) / 10;
  const projectedWeight30d = Math.round((weightKg + projectedWeightDelta30d) * 10) / 10;

  // 4. Logistic Sigmoid Risk Classifier
  const calRatio = totalCalories / Math.max(1, targetCalories);
  const calDeviation = Math.abs(1 - calRatio);
  const waterRatio = Math.min(1, waterMl / Math.max(1, waterTargetMl));
  const mealTypesCount = new Set(meals.map((m) => m.type)).size;
  const mealSpread = Math.min(1, mealTypesCount / 3);
  const normSlope = Math.min(1, Math.abs(regressionSlope) / 150);

  // Log-odds for risk of missing daily target
  const z =
    -1.6 +
    3.4 * calDeviation +
    1.5 * (1 - waterRatio) +
    1.1 * (1 - mealSpread) +
    0.8 * normSlope;
  const riskProbability = Math.round(sigmoid(z) * 100);
  const riskLevel: "Rendah" | "Sedang" | "Tinggi" =
    riskProbability < 35 ? "Rendah" : riskProbability < 65 ? "Sedang" : "Tinggi";

  // 5. Adherence score (0 - 100)
  const calorieScore = Math.max(0, 1 - calDeviation * 1.35) * 55;
  const waterScore = waterRatio * 25;
  const mealBalanceScore = mealSpread * 20;
  const adherenceScore = Math.round(
    Math.min(100, Math.max(0, calorieScore + waterScore + mealBalanceScore)),
  );
  const adherenceLabel: "Sangat Baik" | "Cukup Baik" | "Perlu Perhatian" =
    adherenceScore >= 75 ? "Sangat Baik" : adherenceScore >= 50 ? "Cukup Baik" : "Perlu Perhatian";

  // 6. Content-Based Recommender (Cosine Similarity over 4D feature vector)
  const remaining = targetCalories - totalCalories;
  const recommendedMealType = inferMealTypeByHour(currentHour);
  const idealMealCal =
    remaining > 0 ? Math.min(650, Math.max(180, remaining * 0.65)) : 220;

  const targetProteinDensity = goal === "turun" ? 0.9 : goal === "naik" ? 0.85 : 0.7;
  const userVec = [
    1.0, // calorie fit importance
    targetProteinDensity,
    0.85, // meal-time alignment
    goal === "turun" ? 0.9 : 0.6, // lightness preference
  ];

  const scored: ScoredRecipe[] = candidates.map((recipe) => {
    const calDiffRatio = Math.abs(recipe.kcal - idealMealCal) / Math.max(200, idealMealCal);
    const calFit = Math.max(0.1, 1 - calDiffRatio);
    const proteinDensity = Math.min(1, recipe.proteinGrams / 35);
    const timeFit = recipe.type === recommendedMealType ? 1 : 0.45;
    const lightness = Math.max(0.1, 1 - recipe.kcal / 850);

    const itemVec = [calFit, proteinDensity, timeFit, lightness];
    const sim = cosineSimilarity(userVec, itemVec);
    // Penalize items that exceed remaining calories significantly
    const overPenalty = remaining > 0 && recipe.kcal > remaining + 120 ? 0.82 : 1;
    const matchScore = Math.min(99, Math.max(45, Math.round(sim * 100 * overPenalty)));

    const reason =
      recipe.type === recommendedMealType
        ? `Pas untuk waktu ${recommendedMealType.replace("_", " ")} & sisa kalori`
        : proteinDensity >= 0.7
          ? "Tinggi protein untuk jaga rasa kenyang"
          : "Kalori seimbang dengan target harian";

    return { recipe, matchScore, reason };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  const topRecommendations = scored.slice(0, 3);

  // 7. Insight summary
  let insightSummary = "";
  if (remaining > 450) {
    insightSummary =
      goal === "naik"
        ? `Masih ada ruang ${remaining} kkal (tren ${trendDirection.toLowerCase()}). Prioritaskan menu tinggi protein.`
        : `Sisa ${remaining} kkal hari ini. Pilih menu tinggi serat & protein agar defisit tetap nyaman.`;
  } else if (remaining >= 0) {
    insightSummary = `Asupan mendekati target (sisa ${remaining} kkal) dengan risiko deviasi ${riskLevel.toLowerCase()}.`;
  } else {
    insightSummary = `Asupan melebihi target ${Math.abs(remaining)} kkal. Imbangi dengan hidrasi dan aktivitas ringan.`;
  }

  return {
    adherenceScore,
    adherenceLabel,
    riskProbability,
    riskLevel,
    estimatedTdee,
    emaCalories,
    regressionSlope,
    trendDirection,
    projectedWeightDelta30d,
    projectedWeight30d,
    recommendedMealType,
    topRecommendations,
    insightSummary,
  };
}
