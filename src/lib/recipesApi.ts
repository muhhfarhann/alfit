import { healthyRecipes } from "./content";
import type { RecipeCandidate } from "./dietMl";
import type { MealType } from "./types";

interface MealDbSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

interface MealDbDetail extends MealDbSummary {
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  [key: `strIngredient${number}`]: string | null | undefined;
  [key: `strMeasure${number}`]: string | null | undefined;
}

export const RECIPE_CATEGORIES = [
  { id: "Vegetarian", label: "Vegetarian" },
  { id: "Seafood", label: "Seafood" },
  { id: "Chicken", label: "Ayam" },
  { id: "Breakfast", label: "Sarapan" },
] as const;

export type RecipeCategoryId = (typeof RECIPE_CATEGORIES)[number]["id"];

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function estimateNutrition(name: string, category: string): { kcal: number; protein: number; type: MealType } {
  const h = hashCode(name);
  const lowerCat = category.toLowerCase();
  if (lowerCat === "breakfast") {
    return { kcal: 260 + (h % 140), protein: 12 + (h % 14), type: "sarapan" };
  }
  if (lowerCat === "seafood" || lowerCat === "chicken") {
    return { kcal: 340 + (h % 180), protein: 24 + (h % 18), type: "makan_siang" };
  }
  return { kcal: 240 + (h % 160), protein: 11 + (h % 15), type: "makan_malam" };
}

export function getLocalFallbackRecipes(): RecipeCandidate[] {
  return healthyRecipes.map((r) => {
    const proteinNum = Number(r.protein.replace(/\D/g, "")) || 18;
    return {
      id: r.id,
      name: r.name,
      kcal: r.kcal,
      proteinGrams: proteinNum,
      category: "Pilihan Sehat",
      type: r.type,
      emoji: r.emoji,
      time: r.time,
      ingredients: r.ingredients,
      source: "local",
    };
  });
}

export async function fetchOpenRecipes(
  category: RecipeCategoryId,
  query?: string,
  signal?: AbortSignal,
): Promise<RecipeCandidate[]> {
  const trimmed = query?.trim();
  const url = trimmed
    ? `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(trimmed)}`
    : `https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(category)}`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { meals: MealDbDetail[] | MealDbSummary[] | null };
  const items = data.meals ?? [];

  return items.slice(0, 8).map((item) => {
    const detailItem = item as MealDbDetail;
    const cat: string = detailItem.strCategory || category;
    const est = estimateNutrition(item.strMeal, cat);
    const area = detailItem.strArea ? `${detailItem.strArea} · ` : "";
    return {
      id: `api-${item.idMeal}`,
      name: item.strMeal,
      kcal: est.kcal,
      proteinGrams: est.protein,
      category: cat,
      type: est.type,
      image: item.strMealThumb,
      time: `${15 + (hashCode(item.idMeal) % 20)} mnt`,
      ingredients: `${area}Kategori ${cat} · Estimasi ${est.protein}g protein`,
      source: "api",
    };
  });
}

export async function fetchRecipeDetail(
  apiId: string,
  signal?: AbortSignal,
): Promise<{ ingredients: string; instructions: string } | null> {
  const numericId = apiId.replace(/^api-/, "");
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(numericId)}`,
    { signal },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { meals: MealDbDetail[] | null };
  const meal = data.meals?.[0];
  if (!meal) return null;

  const ingList: string[] = [];
  for (let i = 1; i <= 12; i += 1) {
    const ing = meal[`strIngredient${i}`]?.trim();
    const meas = meal[`strMeasure${i}`]?.trim();
    if (ing) ingList.push(meas ? `${ing} (${meas})` : ing);
  }

  return {
    ingredients: ingList.join(", ") || "Bahan segar pilihan",
    instructions: meal.strInstructions?.trim() || "Ikuti langkah memasak standar hingga matang.",
  };
}
