/**
 * Firebase client SDK (v9+ modular) — initialized from NEXT_PUBLIC_* env vars.
 * Reads .env.local via Next.js (NEXT_PUBLIC_* are inlined at build time).
 */

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getFirestore,
  connectFirestoreEmulator,
  type Firestore,
} from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export function readFirebaseEnv(): FirebaseEnvConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

  if (!apiKey?.trim() || !projectId?.trim() || !appId?.trim()) {
    return null;
  }

  return {
    apiKey: apiKey.trim(),
    authDomain: authDomain?.trim() || `${projectId}.firebaseapp.com`,
    projectId: projectId.trim(),
    storageBucket: storageBucket?.trim() || `${projectId}.appspot.com`,
    messagingSenderId: messagingSenderId?.trim() || "",
    appId: appId.trim(),
  };
}

export function isFirebaseConfigured(): boolean {
  return readFirebaseEnv() !== null;
}

let _emulatorConnected = false;

function initClientFirebase(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const config = readFirebaseEnv();
  if (!config) {
    return false;
  }

  if (!app) {
    const firebaseApp =
      getApps().length > 0 ? getApp() : initializeApp(config);
    app = firebaseApp;
    db = getFirestore(firebaseApp);
    auth = getAuth(firebaseApp);

    if (
      process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATOR === "true" &&
      !_emulatorConnected &&
      db
    ) {
      connectFirestoreEmulator(db, "127.0.0.1", 8080);
      _emulatorConnected = true;
    }
  }

  return true;
}

/** Firebase App — null on server or when env vars are missing */
export let app: FirebaseApp | null = null;

/** Firestore — null on server or when env vars are missing */
export let db: Firestore | null = null;

/** Firebase Auth — null on server or when env vars are missing */
export let auth: Auth | null = null;

if (typeof window !== "undefined") {
  initClientFirebase();
}

export function getAppInstance(): FirebaseApp | null {
  initClientFirebase();
  return app;
}

export function getDb(): Firestore | null {
  initClientFirebase();
  return db;
}

export function getAuthInstance(): Auth | null {
  initClientFirebase();
  return auth;
}

/** @deprecated Use `db` or getDb() */
export function getFirestoreDb(): Firestore | null {
  return getDb();
}

/** @deprecated Use `app` or getAppInstance() */
export function getFirebaseApp(): FirebaseApp | null {
  return getAppInstance();
}
