import { useCallback, useEffect, useRef, useState } from 'react';
import { room, isDemo } from './room';
import type { RoomState } from './types';

/**
 * En modo demo varias "pestañas" comparten el mismo localStorage, así que la
 * identidad se separa con `?p=Ana`. En uso real cada celular tiene el suyo.
 */
const suf = (() => {
  if (!isDemo) return '';
  const p = new URLSearchParams(window.location.search).get('p');
  return p ? `_${p}` : '';
})();

const UID_KEY = 'sp_uid' + suf;
export const myUid = (() => {
  const gen = () => 'u' + Math.random().toString(36).slice(2, 10);
  try {
    let v = localStorage.getItem(UID_KEY);
    if (!v) { v = gen(); localStorage.setItem(UID_KEY, v); }
    return v;
  } catch { return gen(); }
})();

const CODE_KEY = 'sp_last_room' + suf;
export const savedCode = () => { try { return localStorage.getItem(CODE_KEY) ?? ''; } catch { return ''; } };
export const saveCode = (c: string) => { try { localStorage.setItem(CODE_KEY, c); } catch { /* noop */ } };
export const forgetCode = () => { try { localStorage.removeItem(CODE_KEY); } catch { /* noop */ } };

export function useRoom(code: string | null) {
  const [state, setState] = useState<RoomState | null>(null);
  const [gone, setGone] = useState(false);
  const beat = useRef<number | null>(null);

  useEffect(() => {
    if (!code) { setState(null); return; }
    const off = room.subscribe(code, (s) => { setState(s); setGone(!s); });
    beat.current = window.setInterval(() => {
      void room.set(code, `players/${myUid}/lastSeen`, Date.now());
    }, 25_000);
    return () => {
      off();
      if (beat.current) clearInterval(beat.current);
    };
  }, [code]);

  const me = state?.players?.[myUid] ?? null;
  const isHost = Boolean(state && state.hostUid === myUid);
  const myTeam = me?.teamId ? state?.teams?.[me.teamId] ?? null : null;
  const online = Object.values(state?.players ?? {}).filter((p) => p.online);

  const create = useCallback(async (name: string, avatar: string, nGroups: number) => {
    const c = await room.create({ uid: myUid, name, avatar }, nGroups);
    saveCode(c);
    return c;
  }, []);

  const join = useCallback(async (c: string, name: string, avatar: string) => {
    const up = c.toUpperCase();
    const ok = await room.join(up, { uid: myUid, name, avatar });
    if (ok) saveCode(up);
    return ok;
  }, []);

  return { state, me, myTeam, isHost, online, gone, create, join, room };
}
