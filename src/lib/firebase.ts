"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  type Auth,
  type User,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyD0xvNQGtg0jTDxIpMwgEZynr_HalEwOEo",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "alfit-98363.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "alfit-98363",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "alfit-98363.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "228536270983",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:228536270983:web:ac587e1cc020bdd579b822",
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

export function getFirebaseApp(): FirebaseApp {
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) auth = getAuth(getFirebaseApp());
  return auth;
}

export function getFirebaseDb(): Firestore {
  if (!db) db = getFirestore(getFirebaseApp());
  return db;
}

/** Sign in anonymously so every device gets a private, rules-protected document. */
export function ensureUser(): Promise<User | null> {
  const instance = getFirebaseAuth();
  if (instance.currentUser) return Promise.resolve(instance.currentUser);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (user: User | null) => {
      if (settled) return;
      settled = true;
      unsubscribe();
      resolve(user);
    };

    const unsubscribe = onAuthStateChanged(instance, (user) => finish(user));

    signInAnonymously(instance).catch(() => finish(null));

    // Never block the UI on the network.
    setTimeout(() => finish(instance.currentUser), 6000);
  });
}
