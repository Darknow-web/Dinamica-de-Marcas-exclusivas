import { isFirebaseConfigured } from '../config/firebase';
import { localRoom, newCode } from './localRoom';
import type { RoomAPI } from './types';

/** `?demo=1` fuerza la sala local: solo para ensayar, nunca para la capacitación. */
export const isDemo = (() => {
  try { return new URLSearchParams(window.location.search).get('demo') === '1'; }
  catch { return false; }
})();

export const isLive = isFirebaseConfigured && !isDemo;

/**
 * El SDK de Firebase se descarga solo cuando hace falta. Mientras tanto se
 * responde con la implementación local, así el arranque no carga megas de más.
 */
let real: RoomAPI | null = isLive ? null : localRoom;
let loading: Promise<RoomAPI> | null = null;

const resolve = async (): Promise<RoomAPI> => {
  if (real) return real;
  if (!loading) {
    loading = import('./firebaseRoom')
      .then((m) => { real = m.firebaseRoom; return real; })
      .catch((e) => { console.warn('[sala] Firebase no disponible', e); real = localRoom; return localRoom; });
  }
  return loading;
};
if (isLive) void resolve();

export const room: RoomAPI = {
  get live() { return isLive; },
  create: async (...a) => (await resolve()).create(...a),
  join: async (...a) => (await resolve()).join(...a),
  subscribe: (code, cb) => {
    let off: (() => void) | null = null;
    let cancelled = false;
    void resolve().then((r) => { if (!cancelled) off = r.subscribe(code, cb); });
    return () => { cancelled = true; off?.(); };
  },
  set: async (...a) => (await resolve()).set(...a),
  merge: async (...a) => (await resolve()).merge(...a),
  transact: async (...a) => (await resolve()).transact(...a),
  leave: async (...a) => (await resolve()).leave(...a),
};

export { newCode };
export * from './types';
