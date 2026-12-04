export type Mood = "great" | "good" | "okay" | "low" | "bad";
export type MealType = "sarapan" | "makan_siang" | "makan_malam" | "snack";
export type Goal = "turun" | "jaga" | "naik";

export interface MealItem {
  id: string;
  name: string;
  calories: number;
  type: MealType;
  time: string;
}

export interface JournalEntry {
  id: string;
  text: string;
  mood: Mood;
  createdAt: string;
}

export interface Profile {
  name: string;
  goal: Goal;
  targetCalories: number;
  weightKg: number;
  heightCm: number;
  waterTargetMl: number;
  streak: number;
}

export interface AppState {
  profile: Profile;
  meals: MealItem[];
  waterMl: number;
  moods: Record<string, Mood>;
  journals: JournalEntry[];
  doneActivities: string[];
  stressScore: number | null;
}

export const MEAL_LABEL: Record<MealType, string> = {
  sarapan: "Sarapan",
  makan_siang: "Makan Siang",
  makan_malam: "Makan Malam",
  snack: "Camilan",
};

export const GOAL_LABEL: Record<Goal, string> = {
  turun: "Turun Berat Badan",
  jaga: "Jaga Berat Ideal",
  naik: "Naik Massa Sehat",
};

export const MOOD_META: Record<
  Mood,
  { label: string; emoji: string; color: string; score: number }
> = {
  great: { label: "Sangat Baik", emoji: "😄", color: "#22c55e", score: 5 },
  good: { label: "Baik", emoji: "🙂", color: "#14a3bd", score: 4 },
  okay: { label: "Biasa Saja", emoji: "😐", color: "#f5a524", score: 3 },
  low: { label: "Kurang", emoji: "😔", color: "#ff7a59", score: 2 },
  bad: { label: "Berat", emoji: "😢", color: "#ef4444", score: 1 },
};

export const todayKey = (date: Date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
