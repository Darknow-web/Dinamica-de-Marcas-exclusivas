/**
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN DE FIREBASE  (sala en vivo, Firestore)
 * ─────────────────────────────────────────────────────────────
 *  La sala en vivo usa Cloud Firestore. Los valores NO van en el
 *  repositorio (es público): se leen de variables de entorno al
 *  compilar. En local, crea un archivo .env.local con:
 *
 *    VITE_FIREBASE_API_KEY=...
 *    VITE_FIREBASE_AUTH_DOMAIN=...
 *    VITE_FIREBASE_PROJECT_ID=...
 *    VITE_FIREBASE_STORAGE_BUCKET=...
 *    VITE_FIREBASE_MESSAGING_SENDER_ID=...
 *    VITE_FIREBASE_APP_ID=...
 *    VITE_FIREBASE_FIRESTORE_DATABASE_ID=...
 *
 *  En Cloudflare se cargan las mismas variables en la configuración
 *  de compilación. Si faltan, la app avisa en vez de funcionar a
 *  medias (ver src/net/room.ts).
 */
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
  firestoreDatabaseId: env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ?? '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.firestoreDatabaseId
);
