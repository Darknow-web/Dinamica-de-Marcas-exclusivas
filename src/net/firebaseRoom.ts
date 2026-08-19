import { initializeApp } from 'firebase/app';
import {
  getDatabase, ref, set, get, update, onValue, onDisconnect, serverTimestamp, runTransaction,
} from 'firebase/database';
import { firebaseConfig } from '../config/firebase';
import type { Phase, Player, RoomAPI, RoomState, SpeedState, Team } from './types';
import { newCode } from './localRoom';

/** Inicialización perezosa: nada se ejecuta si la config está vacía. */
let _db: ReturnType<typeof getDatabase> | null = null;
const database = () => {
  if (!_db) _db = getDatabase(initializeApp(firebaseConfig));
  return _db;
};
const at = (path: string) => ref(database(), path);

const roomRef = (code: string) => at(`rooms/${code}`);

const asPlayer = (p: Omit<Player, 'teamId' | 'online' | 'lastSeen' | 'xp'>): Player => ({
  ...p, teamId: null, online: true, lastSeen: Date.now(), xp: 0,
});

/** Normaliza lo que devuelve Firebase (los objetos vacíos llegan como undefined) */
const hydrate = (code: string, v: any): RoomState | null => {
  if (!v) return null;
  return {
    code,
    hostUid: v.hostUid ?? '',
    phase: (v.phase ?? 'lobby') as Phase,
    players: v.players ?? {},
    teams: Object.fromEntries(
      Object.entries<any>(v.teams ?? {}).map(([id, t]) => [
        id,
        { ...t, cards: t.cards ?? [], proposals: t.proposals ?? {}, votes: t.votes ?? {}, expoScore: t.expoScore ?? 0, speedScore: t.speedScore ?? 0 } as Team,
      ])
    ),
    speed: v.speed ? { ...v.speed, reps: v.speed.reps ?? {}, answers: v.speed.answers ?? {} } : null,
    createdAt: v.createdAt ?? Date.now(),
  };
};

/** Marca al jugador conectado y programa su desconexión automática */
const attachPresence = (code: string, uid: string) => {
  const online = at(`rooms/${code}/players/${uid}/online`);
  const seen = at(`rooms/${code}/players/${uid}/lastSeen`);
  void set(online, true);
  void set(seen, serverTimestamp());
  void onDisconnect(online).set(false);
};

export const firebaseRoom: RoomAPI = {
  live: true,

  async create(host) {
    // reintenta si el código ya existe
    for (let i = 0; i < 6; i++) {
      const code = newCode();
      const snap = await get(roomRef(code));
      if (snap.exists()) continue;
      await set(roomRef(code), {
        hostUid: host.uid, phase: 'lobby',
        players: { [host.uid]: asPlayer(host) },
        teams: {}, speed: null, createdAt: Date.now(),
      });
      attachPresence(code, host.uid);
      return code;
    }
    throw new Error('No se pudo crear la sala');
  },

  async join(code, me) {
    const snap = await get(roomRef(code));
    if (!snap.exists()) return false;
    const prev = snap.val()?.players?.[me.uid];
    await update(at(`rooms/${code}/players/${me.uid}`), { ...asPlayer(me), teamId: prev?.teamId ?? null, xp: prev?.xp ?? 0 });
    attachPresence(code, me.uid);
    return true;
  },

  subscribe(code, cb) {
    return onValue(roomRef(code), (snap) => cb(hydrate(code, snap.val())));
  },

  async update(code, patch) { await update(roomRef(code), patch as object); },
  async setTeams(code, teams) { await set(at(`rooms/${code}/teams`), teams); },
  async setPlayerTeam(code, uid, teamId) { await set(at(`rooms/${code}/players/${uid}/teamId`), teamId); },
  async proposeName(code, teamId, uid, name) { await set(at(`rooms/${code}/teams/${teamId}/proposals/${uid}`), name); },
  async voteName(code, teamId, voterUid, targetUid) { await set(at(`rooms/${code}/teams/${teamId}/votes/${voterUid}`), targetUid); },
  async lockName(code, teamId, name) { await update(at(`rooms/${code}/teams/${teamId}`), { name, nameLocked: true }); },
  async setPhase(code, phase) { await set(at(`rooms/${code}/phase`), phase); },

  async addScore(code, teamId, field, delta) {
    await runTransaction(at(`rooms/${code}/teams/${teamId}/${field}`), (cur) => (cur ?? 0) + delta);
  },

  async openSpeed(code, state: SpeedState) { await set(at(`rooms/${code}/speed`), state); },

  async answerSpeed(code, uid, option) {
    // transacción: solo se acepta la primera respuesta de cada representante
    await runTransaction(at(`rooms/${code}/speed/answers/${uid}`), (cur) =>
      cur ? cur : { option, at: Date.now() }
    );
  },

  async closeSpeed(code) { await set(at(`rooms/${code}/speed/closed`), true); },
  async leave(code, uid) { await set(at(`rooms/${code}/players/${uid}/online`), false); },
};
