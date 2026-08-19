import type { Phase, Player, RoomAPI, RoomState, SpeedState, Team } from './types';

/**
 * Implementación sin servidor. Guarda la sala en localStorage y avisa a las
 * otras pestañas del mismo navegador con el evento `storage`.
 * Sirve para el modo facilitador (un solo celular) y para probar en el PC.
 */
const key = (code: string) => `sp_room_${code}`;

const readRoom = (code: string): RoomState | null => {
  try {
    const raw = localStorage.getItem(key(code));
    return raw ? (JSON.parse(raw) as RoomState) : null;
  } catch { return null; }
};

const listeners = new Map<string, Set<(s: RoomState | null) => void>>();

const writeRoom = (code: string, s: RoomState | null) => {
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
    listeners.get(code)?.forEach((cb) => cb(readRoom(code)));
  });
}

const mutate = (code: string, fn: (s: RoomState) => RoomState) => {
  const cur = readRoom(code);
  if (!cur) return;
  writeRoom(code, fn(cur));
};

export const newCode = () => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
};

const asPlayer = (p: Omit<Player, 'teamId' | 'online' | 'lastSeen' | 'xp'>): Player => ({
  ...p, teamId: null, online: true, lastSeen: Date.now(), xp: 0,
});

export const localRoom: RoomAPI = {
  live: false,

  async create(host) {
    const code = newCode();
    writeRoom(code, {
      code, hostUid: host.uid, phase: 'lobby',
      players: { [host.uid]: asPlayer(host) },
      teams: {}, speed: null, createdAt: Date.now(),
    });
    return code;
  },

  async join(code, me) {
    const cur = readRoom(code);
    if (!cur) return false;
    writeRoom(code, { ...cur, players: { ...cur.players, [me.uid]: { ...asPlayer(me), ...cur.players[me.uid], online: true } } });
    return true;
  },

  subscribe(code, cb) {
    if (!listeners.has(code)) listeners.set(code, new Set());
    listeners.get(code)!.add(cb);
    cb(readRoom(code));
    return () => { listeners.get(code)?.delete(cb); };
  },

  async update(code, patch) { mutate(code, (s) => ({ ...s, ...patch })); },
  async setTeams(code, teams) { mutate(code, (s) => ({ ...s, teams })); },

  async setPlayerTeam(code, uid, teamId) {
    mutate(code, (s) => (s.players[uid] ? { ...s, players: { ...s.players, [uid]: { ...s.players[uid], teamId } } } : s));
  },

  async proposeName(code, teamId, uid, name) {
    mutate(code, (s) => {
      const t = s.teams[teamId];
      if (!t) return s;
      return { ...s, teams: { ...s.teams, [teamId]: { ...t, proposals: { ...t.proposals, [uid]: name } } } };
    });
  },

  async voteName(code, teamId, voterUid, targetUid) {
    mutate(code, (s) => {
      const t = s.teams[teamId];
      if (!t) return s;
      return { ...s, teams: { ...s.teams, [teamId]: { ...t, votes: { ...t.votes, [voterUid]: targetUid } } } };
    });
  },

  async lockName(code, teamId, name) {
    mutate(code, (s) => {
      const t = s.teams[teamId];
      if (!t) return s;
      return { ...s, teams: { ...s.teams, [teamId]: { ...t, name, nameLocked: true } } };
    });
  },

  async setPhase(code, phase: Phase) { mutate(code, (s) => ({ ...s, phase })); },

  async addScore(code, teamId, field, delta) {
    mutate(code, (s) => {
      const t = s.teams[teamId];
      if (!t) return s;
      return { ...s, teams: { ...s.teams, [teamId]: { ...t, [field]: (t[field] ?? 0) + delta } as Team } };
    });
  },

  async openSpeed(code, state: SpeedState) { mutate(code, (s) => ({ ...s, speed: state })); },

  async answerSpeed(code, uid, option) {
    mutate(code, (s) => {
      if (!s.speed || s.speed.closed || s.speed.answers[uid]) return s;
      return { ...s, speed: { ...s.speed, answers: { ...s.speed.answers, [uid]: { option, at: Date.now() } } } };
    });
  },

  async closeSpeed(code) { mutate(code, (s) => (s.speed ? { ...s, speed: { ...s.speed, closed: true } } : s)); },

  async leave(code, uid) {
    mutate(code, (s) => (s.players[uid] ? { ...s, players: { ...s.players, [uid]: { ...s.players[uid], online: false } } } : s));
  },
};
