import { initializeApp } from 'firebase/app';
import {
  getDatabase, ref, set, get, update, onValue, onDisconnect, runTransaction,
} from 'firebase/database';
import { firebaseConfig } from '../config/firebase';
import { makeTeams } from '../game/teams';
import type { Phase, PlayerSeed, RoomAPI, RoomState, Team } from './types';
import { newCode } from './localRoom';

/** Firebase se inicializa la primera vez que se usa, no al importar. */
let _db: ReturnType<typeof getDatabase> | null = null;
const database = () => {
  if (!_db) _db = getDatabase(initializeApp(firebaseConfig));
  return _db;
};
const at = (path: string) => ref(database(), path);
const roomRef = (code: string) => at(`rooms/${code}`);

/** Firebase omite los objetos y arreglos vacíos: hay que reponerlos */
const hydrate = (code: string, v: any): RoomState | null => {
  if (!v) return null;
  const teams: Record<string, Team> = Object.fromEntries(
    Object.entries<any>(v.teams ?? {}).map(([id, t]) => [id, {
      id,
      name: t.name ?? id,
      emblem: t.emblem,
      leaders: t.leaders ?? {},
      votes: t.votes ?? {},
      scores: t.scores ?? {},
      match: t.match ? { ...t.match, solved: t.match.solved ?? [] } : null,
      pyramid: t.pyramid ? { ...t.pyramid, placed: t.pyramid.placed ?? {} } : null,
      quiz: t.quiz ? { ...t.quiz, questions: t.quiz.questions ?? [], answers: t.quiz.answers ?? {} } : null,
    }]),
  );
  return {
    code,
    hostUid: v.hostUid ?? '',
    phase: (v.phase ?? 'lobby') as Phase,
    nGroups: v.nGroups ?? Object.keys(teams).length,
    order: v.order ?? Object.keys(teams),
    turn: v.turn ?? 0,
    players: v.players ?? {},
    teams,
    createdAt: v.createdAt ?? Date.now(),
  };
};

/** Marca al jugador en línea y programa su desconexión automática */
const presence = (code: string, uid: string) => {
  const online = at(`rooms/${code}/players/${uid}/online`);
  void set(online, true);
  void onDisconnect(online).set(false);
};

export const firebaseRoom: RoomAPI = {
  live: true,

  async create(host: PlayerSeed, nGroups: number) {
    for (let i = 0; i < 6; i++) {
      const code = newCode();
      if ((await get(roomRef(code))).exists()) continue;
      const teams = makeTeams(nGroups);
      await set(roomRef(code), {
        hostUid: host.uid, phase: 'lobby', nGroups,
        order: Object.keys(teams), turn: 0,
        players: { [host.uid]: { ...host, teamId: null, online: true, lastSeen: Date.now() } },
        teams, createdAt: Date.now(),
      });
      presence(code, host.uid);
      return code;
    }
    throw new Error('No se pudo crear la sala');
  },

  async join(code, me) {
    const snap = await get(roomRef(code));
    if (!snap.exists()) return false;
    const prev = snap.val()?.players?.[me.uid];
    await update(at(`rooms/${code}/players/${me.uid}`), {
      ...me, teamId: prev?.teamId ?? null, online: true, lastSeen: Date.now(),
    });
    presence(code, me.uid);
    return true;
  },

  subscribe(code, cb) {
    return onValue(roomRef(code), (snap) => cb(hydrate(code, snap.val())));
  },

  async set(code, path, value) { await set(at(`rooms/${code}/${path}`), value ?? null); },
  async merge(code, path, patch) { await update(at(`rooms/${code}/${path}`), patch); },
  async transact(code, path, fn) { await runTransaction(at(`rooms/${code}/${path}`), (cur) => fn(cur)); },
  async leave(code, uid) { await set(at(`rooms/${code}/players/${uid}/online`), false); },
};
