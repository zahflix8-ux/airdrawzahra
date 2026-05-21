export type { FirebaseEnvConfig } from "@/lib/firebase";

export {
  readFirebaseEnv,
  isFirebaseConfigured,
  app,
  db,
  auth,
  getAppInstance,
  getDb,
  getAuthInstance,
  getFirestoreDb,
  getFirebaseApp,
} from "@/lib/firebase";

/** @deprecated Use FirebaseEnvConfig */
export type FirebaseConfig = import("@/lib/firebase").FirebaseEnvConfig;

/** @deprecated Use readFirebaseEnv() */
export { readFirebaseEnv as getFirebaseConfigFromEnv } from "@/lib/firebase";
