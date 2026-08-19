/**
 * ─────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN DE FIREBASE  (sala en vivo)
 * ─────────────────────────────────────────────────────────────
 *  La app funciona SIN esto: si dejas los campos vacíos corre en
 *  "modo local" y el facilitador reparte los equipos desde su
 *  celular. Todo lo demás es idéntico.
 *
 *  Para activar la sala en vivo entre varios celulares:
 *   1. Entra a https://console.firebase.google.com y crea un proyecto.
 *   2. Menú "Realtime Database" → Crear base de datos → modo de prueba.
 *   3. Configuración del proyecto → Tus apps → Web (</>) → registra la app.
 *   4. Copia los valores que te muestra y pégalos abajo.
 *   5. Listo. La app detecta sola que ya está configurada.
 *
 *  Nota: databaseURL es obligatorio; termina en .firebasedatabase.app
 *  o en .firebaseio.com según la región que elijas.
 */
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.databaseURL && firebaseConfig.projectId
);
