import { makeTeams } from '../game/teams';
import type { PlayerSeed, RoomAPI, RoomState } from './types';

/**
 * Sala guardada en localStorage. NO es un modo para el usuario: solo se usa
 * abriendo la app con `?demo=1`, para poder ensayar los tres retos en varias
 * pestañas sin depender de Firebase.
 */
const key = (code: string) => `sp_room_${code}`;
const listeners = new Map<string, Set<(s: RoomState | null) => void>>();

const read = (code: string): RoomState | null => {
  try {
    const raw = localStorage.getItem(key(code));
    return raw ? (JSON.parse(raw) as RoomState) : null;
  } catch { return null; }
};

const write = (code: string, s: RoomState | null) => {
  try {
    if (s) localStorage.setItem(key(code), JSON.stringify(s));
    else localStorage.removeItem(key(code));
  } catch { /* noop */ }
  listeners.get(code)?.forEach((cb) => cb(s));
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith('sp_room_')) return;
    const code = e.key.replace('sp_room_', '');
    listeners.get(code)?.forEach((cb) => cb(read(code)));
  });
}

/** Escribe `value` en la ruta indicada, creando los objetos intermedios */
const setPath = (root: any, path: string, value: unknown) => {
  if (!path) return value;
  const parts = path.split('/');
  const copy = Array.isArray(root) ? [...root] : { ...root };
  let node = copy;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    node[p] = node[p] && typeof node[p] === 'object' ? (Array.isArray(node[p]) ? [...node[p]] : { ...node[p] }) : {};
    node = node[p];
  }
  const last = parts[parts.length - 1];
  if (value === undefined) delete node[last];
  else node[last] = value;
  return copy;
};

const getPath = (root: any, path: string) =>
  path.split('/').reduce((acc, p) => (acc == null ? acc : acc[p]), root);

export const newCode = () => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
};

export const localRoom: RoomAPI = {
  live: false,

  async create(host: PlayerSeed, nGroups: number) {
    const code = newCode();
    write(code, {
      code, hostUid: host.uid, phase: 'lobby', nGroups,
      order: Object.keys(makeTeams(nGroups)), turn: 0,
      players: { [host.uid]: { ...host, teamId: null, online: true, lastSeen: Date.now() } },
      teams: makeTeams(nGroups),
      createdAt: Date.now(),
    });
    return code;
  },

  async join(code, me) {
    const cur = read(code);
    if (!cur) return false;
    const prev = cur.players[me.uid];
    write(code, {
      ...cur,
      players: { ...cur.players, [me.uid]: { ...me, teamId: prev?.teamId ?? null, online: true, lastSeen: Date.now() } },
    });
    return true;
  },

  subscribe(code, cb) {
    if (!listeners.has(code)) listeners.set(code, new Set());
    listeners.get(code)!.add(cb);
    cb(read(code));
    return () => { listeners.get(code)?.delete(cb); };
  },

  async set(code, path, value) {
    const cur = read(code);
    if (cur) write(code, setPath(cur, path, value));
  },

  async merge(code, path, patch) {
    const cur = read(code);
    if (!cur) return;
    let next: any = cur;
    for (const [k, v] of Object.entries(patch)) next = setPath(next, `${path}/${k}`, v);
    write(code, next);
  },

  async transact(code, path, fn) {
    const cur = read(code);
    if (!cur) return;
    write(code, setPath(cur, path, fn(getPath(cur, path))));
  },

  async leave(code, uid) {
    const cur = read(code);
    if (cur?.players[uid]) await this.set(code, `players/${uid}/online`, false);
  },
};
