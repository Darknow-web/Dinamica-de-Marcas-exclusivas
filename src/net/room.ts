import { isFirebaseConfigured } from '../config/firebase';
import { localRoom, newCode } from './localRoom';
import type { RoomAPI } from './types';

/**
 * El SDK de Firebase solo se descarga si la sala está configurada, y solo
 * cuando alguien entra a la sala. Mientras tanto se usa la implementación local,
 * así el arranque de la app no carga megas de más.
 */
let real: RoomAPI | null = isFirebaseConfigured ? null : localRoom;
let loading: Promise<RoomAPI> | null = null;

const resolve = async (): Promise<RoomAPI> => {
  if (real) return real;
  if (!loading) {
    loading = import('./firebaseRoom')
      .then((m) => { real = m.firebaseRoom; return real; })
      .catch((e) => { console.warn('[sala] Firebase no disponible, se usa el modo local.', e); real = localRoom; return real; });
  }
  return loading;
};

// Precarga en segundo plano para que la primera acción no espere.
if (isFirebaseConfigured) void resolve();

/** Envuelve la API para que cada llamada espere a que el SDK esté listo. */
export const room: RoomAPI = {
  get live() { return isFirebaseConfigured; },
  create: async (...a) => (await resolve()).create(...a),
  join: async (...a) => (await resolve()).join(...a),
  subscribe: (code, cb) => {
    let off: (() => void) | null = null;
    let cancelled = false;
    void resolve().then((r) => { if (!cancelled) off = r.subscribe(code, cb); });
    return () => { cancelled = true; off?.(); };
  },
  update: async (...a) => (await resolve()).update(...a),
  setTeams: async (...a) => (await resolve()).setTeams(...a),
  setPlayerTeam: async (...a) => (await resolve()).setPlayerTeam(...a),
  proposeName: async (...a) => (await resolve()).proposeName(...a),
  voteName: async (...a) => (await resolve()).voteName(...a),
  lockName: async (...a) => (await resolve()).lockName(...a),
  setPhase: async (...a) => (await resolve()).setPhase(...a),
  addScore: async (...a) => (await resolve()).addScore(...a),
  openSpeed: async (...a) => (await resolve()).openSpeed(...a),
  answerSpeed: async (...a) => (await resolve()).answerSpeed(...a),
  closeSpeed: async (...a) => (await resolve()).closeSpeed(...a),
  leave: async (...a) => (await resolve()).leave(...a),
};

export const isLive = isFirebaseConfigured;
export { newCode };
export type { Player, Team, RoomState, SpeedState, Phase } from './types';
