import { useCallback, useEffect, useState } from 'react';

export interface Badge { id: string; label: string; icon: string; desc: string }

export const BADGES: Badge[] = [
  { id: 'primer-paso',  label: 'Primer Paso',        icon: '🐾', desc: 'Completaste tu primer reto.' },
  { id: 'piramide',     label: 'Maestro Pirámide',   icon: '🔺', desc: 'Armaste la pirámide nutricional sin errores.' },
  { id: 'relaciona',    label: 'Conector Experto',   icon: '🔗', desc: 'Relacionaste una marca completa sin fallar.' },
  { id: 'todas-marcas', label: 'Coleccionista',      icon: '🏅', desc: 'Dominaste las 9 marcas exclusivas.' },
  { id: 'presentacion', label: 'Ojo de Halcón',      icon: '👁️', desc: 'Identificaste las presentaciones correctamente.' },
  { id: 'juguetes',     label: 'Rey del Juguete',    icon: '🧸', desc: 'Clasificaste los juguetes por etapa sin errores.' },
  { id: 'protocolo',    label: 'Vendedor Estrella',  icon: '⭐', desc: 'Completaste un role play perfecto.' },
  { id: 'combo10',      label: 'Racha de Fuego',     icon: '🔥', desc: 'Lograste una racha de 10 aciertos.' },
  { id: 'campeon',      label: 'Campeón SuperPet',   icon: '👑', desc: 'Superaste los 5000 puntos.' },
];

export interface Profile {
  name: string;
  avatar: string;
  tienda: string;
  xp: number;
  badges: string[];
  brandsMastered: string[];
  bestCombo: number;
  plays: number;
}

const KEY = 'sp_reto_marcas_v1';
const KEY_RANK = 'sp_reto_ranking_v1';

const empty: Profile = { name: '', avatar: '🐶', tienda: '', xp: 0, badges: [], brandsMastered: [], bestCombo: 0, plays: 0 };

const read = (): Profile => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch { return empty; }
};

const write = (p: Profile) => {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* noop */ }
};

export interface RankRow { name: string; avatar: string; tienda: string; xp: number; at: number }

export const readRanking = (): RankRow[] => {
  try { return JSON.parse(localStorage.getItem(KEY_RANK) || '[]'); } catch { return []; }
};

export const pushRanking = (row: RankRow) => {
  try {
    const list = readRanking().filter((r) => r.name.toLowerCase() !== row.name.toLowerCase());
    list.push(row);
    list.sort((a, b) => b.xp - a.xp);
    localStorage.setItem(KEY_RANK, JSON.stringify(list.slice(0, 30)));
  } catch { /* noop */ }
};

export const level = (xp: number) => Math.floor(xp / 700) + 1;
export const levelName = (lv: number) =>
  ['Aprendiz', 'Asesor Jr.', 'Asesor', 'Asesor Pro', 'Especialista', 'Experto de Marca', 'Entrenador', 'Leyenda SuperPet'][
    Math.min(lv - 1, 7)
  ];
export const xpInLevel = (xp: number) => xp % 700;

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(read);

  useEffect(() => { write(profile); }, [profile]);

  const addXp = useCallback((n: number) => setProfile((p) => ({ ...p, xp: p.xp + n })), []);

  const award = useCallback((id: string): boolean => {
    let granted = false;
    setProfile((p) => {
      if (p.badges.includes(id)) return p;
      granted = true;
      return { ...p, badges: [...p.badges, id] };
    });
    return granted;
  }, []);

  const masterBrand = useCallback((id: string) => {
    setProfile((p) => (p.brandsMastered.includes(id) ? p : { ...p, brandsMastered: [...p.brandsMastered, id] }));
  }, []);

  const setCombo = useCallback((c: number) => {
    setProfile((p) => (c > p.bestCombo ? { ...p, bestCombo: c } : p));
  }, []);

  const countPlay = useCallback(() => setProfile((p) => ({ ...p, plays: p.plays + 1 })), []);

  const login = useCallback((name: string, avatar: string, tienda: string) => {
    setProfile((p) => ({ ...p, name, avatar, tienda }));
  }, []);

  const reset = useCallback(() => setProfile(empty), []);

  return { profile, setProfile, addXp, award, masterBrand, setCombo, countPlay, login, reset };
}
