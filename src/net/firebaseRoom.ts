import { initializeApp } from 'firebase/app';
import {
  getFirestore, doc, setDoc, getDoc, updateDoc, onSnapshot, runTransaction
} from 'firebase/firestore';
import { firebaseConfig } from '../config/firebase';
import { makeTeams } from '../game/teams';
import type { Phase, PlayerSeed, RoomAPI, RoomState, Team } from './types';
import { newCode } from './localRoom';

/** Firebase se inicializa la primera vez que se usa, no al importar. */
let _db: ReturnType<typeof getFirestore> | null = null;
const database = () => {
  if (!_db) {
    const app = initializeApp(firebaseConfig);
    _db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId || '(default)');
  }
  return _db;
};
const roomRef = (code: string) => doc(database(), `rooms/${code}`);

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

const presence = (code: string, uid: string) => {
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      // Best-effort cleanup for Firestore since it lacks onDisconnect
      try {
        const ref = roomRef(code);
        void updateDoc(ref, { [`players.${uid}.online`]: false });
      } catch (e) {
        // Ignored
      }
    });
  }
};

export const firebaseRoom: RoomAPI = {
  live: true,

  async create(host: PlayerSeed, nGroups: number) {
    console.log('[firebaseRoom] create called', host, nGroups);
    for (let i = 0; i < 6; i++) {
      const code = newCode();
      console.log('[firebaseRoom] checking code', code);
      if ((await getDoc(roomRef(code))).exists()) {
        console.log('[firebaseRoom] code exists, retrying', code);
        continue;
      }
      const teams = makeTeams(nGroups);
      console.log('[firebaseRoom] saving doc', code);
      await setDoc(roomRef(code), {
        hostUid: host.uid, phase: 'lobby', nGroups,
        order: Object.keys(teams), turn: 0,
        players: { [host.uid]: { ...host, teamId: null, online: true, lastSeen: Date.now() } },
        teams, createdAt: Date.now(),
      });
      console.log('[firebaseRoom] saved doc, returning', code);
      presence(code, host.uid);
      return code;
    }
    throw new Error('No se pudo crear la sala');
  },

  async join(code, me) {
    console.log('[firebaseRoom] join called', code, me);
    const snap = await getDoc(roomRef(code));
    if (!snap.exists()) return false;
    const prev = snap.data()?.players?.[me.uid];
    
    await updateDoc(roomRef(code), {
      [`players.${me.uid}`]: { ...me, teamId: prev?.teamId ?? null, online: true, lastSeen: Date.now() }
    });
    presence(code, me.uid);
    return true;
  },

  subscribe(code, cb) {
    console.log('[firebaseRoom] subscribe called', code);
    return onSnapshot(roomRef(code), (snap) => {
      console.log('[firebaseRoom] onSnapshot fired', code, snap.exists(), snap.data());
      cb(hydrate(code, snap.data()));
    }, (error) => {
      console.error('[firebaseRoom] onSnapshot error', error);
    });
  },

  async set(code, path, value) {
    const fieldPath = path.replace(/\//g, '.');
    await updateDoc(roomRef(code), { [fieldPath]: value ?? null });
  },

  async merge(code, path, patch) {
    const fieldPath = path.replace(/\//g, '.');
    const updates: Record<string, any> = {};
    for (const [k, v] of Object.entries(patch)) {
      updates[`${fieldPath}.${k}`] = v;
    }
    await updateDoc(roomRef(code), updates);
  },

  async transact(code, path, fn) {
    const fieldPath = path.replace(/\//g, '.');
    await runTransaction(database(), async (transaction) => {
      const docSnap = await transaction.get(roomRef(code));
      if (!docSnap.exists()) return;
      const data = docSnap.data();
      let cur: any = data;
      for (const part of path.split('/')) {
        if (cur == null) break;
        cur = cur[part];
      }
      const next = fn(cur);
      transaction.update(roomRef(code), { [fieldPath]: next });
    });
  },

  async leave(code, uid) {
    try {
      await updateDoc(roomRef(code), { [`players.${uid}.online`]: false });
    } catch (e) {
      // Ignore if document doesn't exist
    }
  },
};
