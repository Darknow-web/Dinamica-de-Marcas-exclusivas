import { useCallback, useEffect, useRef, useState } from 'react';
import { room } from './room';
import type { Player, RoomState } from './types';

const UID_KEY = 'sp_uid';
export const myUid = (() => {
  try {
    let v = localStorage.getItem(UID_KEY);
    if (!v) { v = 'u' + Math.random().toString(36).slice(2, 10); localStorage.setItem(UID_KEY, v); }
    return v;
  } catch { return 'u' + Math.random().toString(36).slice(2, 10); }
})();

const CODE_KEY = 'sp_last_room';
export const savedCode = () => { try { return localStorage.getItem(CODE_KEY) ?? ''; } catch { return ''; } };
export const saveCode = (c: string) => { try { localStorage.setItem(CODE_KEY, c); } catch { /* noop */ } };

export function useRoom(code: string | null) {
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const beat = useRef<number | null>(null);

  useEffect(() => {
    if (!code) { setState(null); return; }
    const off = room.subscribe(code, (s) => {
      setState(s);
      if (!s) setError('Esa sala ya no existe.');
    });
    // latido: mantiene "en línea" incluso sin Firebase
    beat.current = window.setInterval(() => {
      void room.update(code, {} as any);
    }, 25000);
    return () => {
      off();
      if (beat.current) clearInterval(beat.current);
    };
  }, [code]);

  const me: Player | null = state?.players?.[myUid] ?? null;
  const isHost = Boolean(state && state.hostUid === myUid);
  const online = Object.values(state?.players ?? {}).filter((p) => p.online);

  const create = useCallback(async (name: string, avatar: string, tienda: string) => {
    const c = await room.create({ uid: myUid, name, avatar, tienda });
    saveCode(c);
    return c;
  }, []);

  const join = useCallback(async (c: string, name: string, avatar: string, tienda: string) => {
    const ok = await room.join(c.toUpperCase(), { uid: myUid, name, avatar, tienda });
    if (ok) saveCode(c.toUpperCase());
    else setError('No encontramos esa sala. Revisa el código.');
    return ok;
  }, []);

  return { state, me, isHost, online, error, setError, create, join, room };
}
