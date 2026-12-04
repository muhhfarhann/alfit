"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ensureUser, getFirebaseDb } from "./firebase";
import {
  type AppState,
  type JournalEntry,
  type MealItem,
  type MealType,
  type Mood,
  type Profile,
  todayKey,
} from "./types";

const STORAGE_KEY = "allfit.state.v1";

export type SyncStatus = "local" | "sync" | "synced" | "offline";

/** Deterministic seed used during SSR/prerendering (no Date.now / new Date()). */
function staticSeed(): AppState {
  return {
    profile: {
      name: "Farhan",
      goal: "turun",
      targetCalories: 1800,
      weightKg: 74,
      heightCm: 172,
      waterTargetMl: 2000,
      streak: 12,
    },
    meals: [
      { id: "seed-1", name: "Oatmeal & pisang", calories: 320, type: "sarapan", time: "07:15" },
      { id: "seed-2", name: "Nasi merah + ayam grill", calories: 520, type: "makan_siang", time: "12:40" },
      { id: "seed-3", name: "Greek yogurt", calories: 150, type: "snack", time: "16:10" },
    ],
    waterMl: 750,
    moods: {},
    journals: [
      {
        id: "seed-j1",
        text: "Hari ini aku berhasil masak sendiri dan tidak pesan makanan online. Kecil, tapi aku bangga.",
        mood: "good",
        createdAt: "2026-01-01T12:00:00.000Z",
      },
    ],
    doneActivities: [],
    stressScore: null,
  };
}

/** Client-only dynamic seed populated on mount when no local/remote data exists yet. */
function clientSeed(): AppState {
  const base = staticSeed();
  const days: Record<string, Mood> = {};
  const moodCycle: Mood[] = ["good", "great", "okay", "good", "low", "good", "great"];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days[todayKey(d)] = moodCycle[6 - i];
  }

  return {
    ...base,
    moods: days,
    journals: [
      {
        id: "seed-j1",
        text: "Hari ini aku berhasil masak sendiri dan tidak pesan makanan online. Kecil, tapi aku bangga.",
        mood: "good",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
  };
}

function mergeWithSeed(partial: Partial<AppState> | null | undefined, base: AppState): AppState {
  if (!partial) return base;
  return {
    ...base,
    ...partial,
    profile: {
      ...base.profile,
      ...(partial.profile ?? {}),
    },
    meals: Array.isArray(partial.meals) ? partial.meals : base.meals,
    moods: partial.moods && typeof partial.moods === "object" ? partial.moods : base.moods,
    journals: Array.isArray(partial.journals) ? partial.journals : base.journals,
    doneActivities: Array.isArray(partial.doneActivities)
      ? partial.doneActivities
      : base.doneActivities,
    waterMl: typeof partial.waterMl === "number" ? partial.waterMl : base.waterMl,
    stressScore:
      typeof partial.stressScore === "number" || partial.stressScore === null
        ? partial.stressScore
        : base.stressScore,
  };
}

const emptySubscribe = () => () => {};

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  today: string;
  sync: SyncStatus;
  uid: string | null;
  addMeal: (meal: { name: string; calories: number; type: MealType }) => void;
  removeMeal: (id: string) => void;
  addWater: (ml: number) => void;
  resetWater: () => void;
  setMood: (mood: Mood) => void;
  setStressScore: (score: number | null) => void;
  saveJournal: (text: string, mood: Mood) => void;
  removeJournal: (id: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  toggleActivity: (id: string) => void;
  retrySync: () => Promise<void>;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(staticSeed);
  const [today, setToday] = useState<string>("");
  const [cloudSync, setCloudSync] = useState<SyncStatus>("local");
  const [uid, setUid] = useState<string | null>(null);

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );

  const remoteLoaded = useRef(false);
  const localLoaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestStateRef = useRef(state);

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  const connectAndSync = useCallback(async () => {
    setToday(todayKey(new Date()));

    // Load localStorage first (or initialize dynamic client seed on first visit)
    if (!localLoaded.current) {
      localLoaded.current = true;
      const dynamicBase = clientSeed();
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = mergeWithSeed(JSON.parse(raw) as Partial<AppState>, dynamicBase);
          latestStateRef.current = parsed;
          setState(parsed);
        } else {
          latestStateRef.current = dynamicBase;
          setState(dynamicBase);
        }
      } catch {
        latestStateRef.current = dynamicBase;
        setState(dynamicBase);
      }
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setCloudSync("offline");
      return;
    }

    setCloudSync("sync");
    try {
      const user = await ensureUser();
      if (!user) {
        setCloudSync("offline");
        return;
      }
      setUid(user.uid);
      const docRef = doc(getFirebaseDb(), "users", user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists() && !remoteLoaded.current) {
        const remote = snap.data()?.state as Partial<AppState> | undefined;
        if (remote?.profile) {
          const merged = mergeWithSeed(remote, clientSeed());
          latestStateRef.current = merged;
          setState(merged);
          remoteLoaded.current = true;
        }
      } else if (!snap.exists()) {
        await setDoc(docRef, {
          state: latestStateRef.current,
          updatedAt: new Date().toISOString(),
        });
        remoteLoaded.current = true;
      }
      setCloudSync("synced");
    } catch {
      setCloudSync("offline");
    }
  }, []);

  // Connect Firebase anonymously on mount and whenever device regains network.
  useEffect(() => {
    const id = setTimeout(() => {
      void connectAndSync();
    }, 0);

    const onOnline = () => {
      void connectAndSync();
    };
    window.addEventListener("online", onOnline);
    return () => {
      clearTimeout(id);
      window.removeEventListener("online", onOnline);
    };
  }, [connectAndSync]);

  // Persist locally + debounce to Firestore.
  useEffect(() => {
    if (!hydrated || !localLoaded.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full / private mode
    }

    if (!isOnline || !uid) return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setCloudSync("sync");
      try {
        await setDoc(doc(getFirebaseDb(), "users", uid), {
          state,
          updatedAt: new Date().toISOString(),
        });
        setCloudSync("synced");
      } catch {
        setCloudSync("offline");
      }
    }, 900);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [state, uid, hydrated, isOnline]);

  const mutateState = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState(updater);
      if (uid && isOnline) {
        setCloudSync("sync");
      }
    },
    [uid, isOnline],
  );

  const addMeal = useCallback(
    (meal: { name: string; calories: number; type: MealType }) => {
      const item: MealItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: meal.name,
        calories: meal.calories,
        type: meal.type,
        time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      };
      mutateState((s) => ({ ...s, meals: [...s.meals, item] }));
    },
    [mutateState],
  );

  const removeMeal = useCallback(
    (id: string) => {
      mutateState((s) => ({ ...s, meals: s.meals.filter((m) => m.id !== id) }));
    },
    [mutateState],
  );

  const addWater = useCallback(
    (ml: number) => {
      mutateState((s) => ({ ...s, waterMl: Math.max(0, s.waterMl + ml) }));
    },
    [mutateState],
  );

  const resetWater = useCallback(() => {
    mutateState((s) => ({ ...s, waterMl: 0 }));
  }, [mutateState]);

  const setMood = useCallback(
    (mood: Mood) => {
      const key = todayKey(new Date());
      mutateState((s) => ({ ...s, moods: { ...s.moods, [key]: mood } }));
    },
    [mutateState],
  );

  const setStressScore = useCallback(
    (score: number | null) => {
      mutateState((s) => ({ ...s, stressScore: score }));
    },
    [mutateState],
  );

  const saveJournal = useCallback(
    (text: string, mood: Mood) => {
      const entry: JournalEntry = {
        id: `${Date.now()}`,
        text,
        mood,
        createdAt: new Date().toISOString(),
      };
      mutateState((s) => ({ ...s, journals: [entry, ...s.journals] }));
    },
    [mutateState],
  );

  const removeJournal = useCallback(
    (id: string) => {
      mutateState((s) => ({ ...s, journals: s.journals.filter((j) => j.id !== id) }));
    },
    [mutateState],
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      mutateState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
    },
    [mutateState],
  );

  const toggleActivity = useCallback(
    (id: string) => {
      mutateState((s) => ({
        ...s,
        doneActivities: s.doneActivities.includes(id)
          ? s.doneActivities.filter((x) => x !== id)
          : [...s.doneActivities, id],
      }));
    },
    [mutateState],
  );

  const resetDemo = useCallback(() => {
    const fresh = clientSeed();
    mutateState(() => fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, [mutateState]);

  const sync: SyncStatus = !isOnline ? "offline" : cloudSync;

  const value = useMemo<StoreValue>(
    () => ({
      state,
      hydrated,
      today,
      sync,
      uid,
      addMeal,
      removeMeal,
      addWater,
      resetWater,
      setMood,
      setStressScore,
      saveJournal,
      removeJournal,
      updateProfile,
      toggleActivity,
      retrySync: connectAndSync,
      resetDemo,
    }),
    [
      state,
      hydrated,
      today,
      sync,
      uid,
      addMeal,
      removeMeal,
      addWater,
      resetWater,
      setMood,
      setStressScore,
      saveJournal,
      removeJournal,
      updateProfile,
      toggleActivity,
      connectAndSync,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useApp must be used inside AppStoreProvider");
  return ctx;
}
