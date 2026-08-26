import { useCallback, useEffect, useState } from 'react';

export interface Me { name: string; avatar: string }

const KEY = 'sp_me_v4';
const empty: Me = { name: '', avatar: '🐶' };

const read = (): Me => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch { return empty; }
};

export const AVATARS = ['🐶', '🐱', '🦮', '🐈‍⬛', '🐕‍🦺', '🐩', '🦴', '🐾', '🐹', '🐰', '🦜', '🐢'];

/** Solo guarda quién eres en este celular. Todo lo demás vive en la sala. */
export function useMe() {
  const [me, setMe] = useState<Me>(read);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* noop */ }
  }, [me]);
  const save = useCallback((name: string, avatar: string) => setMe({ name, avatar }), []);
  return { me, save };
}
