import { useCallback, useEffect, useState } from 'react';
import { BRANDS } from '../data/brands';

export interface Badge { id: string; label: string; icon: string; desc: string; group: 'marcas' | 'quiz' | 'venta' | 'equipo' }

export const BADGES: Badge[] = [
  // ── Marcas ──
  { id: 'primer-paso',  group: 'marcas', label: 'Primer Paso',      icon: '🐾', desc: 'Completaste tu primer reto.' },
  { id: 'relaciona',    group: 'marcas', label: 'Conector Experto', icon: '🔗', desc: 'Relacionaste una ficha completa sin fallar.' },
  { id: 'perros',       group: 'marcas', label: 'Experto Canino',   icon: '🐶', desc: 'Dominaste las 7 fichas de perro.' },
  { id: 'gatos',        group: 'marcas', label: 'Experto Felino',   icon: '🐱', desc: 'Dominaste las 7 fichas de gato.' },
  { id: 'todas-marcas', group: 'marcas', label: 'Coleccionista',    icon: '🏅', desc: 'Dominaste las 14 fichas del portafolio.' },
  { id: 'piramide',     group: 'marcas', label: 'Maestro Pirámide', icon: '🔺', desc: 'Armaste la pirámide sin un solo error.' },
  { id: 'posicion',     group: 'marcas', label: 'Estratega',        icon: '🗺️', desc: 'Acertaste una pregunta de posicionamiento contra la competencia.' },

  // ── Quiz ──
  { id: 'quiz-facil',   group: 'quiz', label: 'Calentando',      icon: '🟢', desc: 'Superaste el desafío en nivel fácil.' },
  { id: 'quiz-medio',   group: 'quiz', label: 'Afinando',        icon: '🟡', desc: 'Superaste el desafío en nivel medio.' },
  { id: 'quiz-dificil', group: 'quiz', label: 'Nivel Leyenda',   icon: '🔴', desc: 'Superaste el desafío difícil sin fallar ninguna.' },
  { id: 'combo10',      group: 'quiz', label: 'Racha de Fuego',  icon: '🔥', desc: 'Lograste una racha de 10 aciertos.' },
  { id: 'combo15',      group: 'quiz', label: 'Imparable',       icon: '⚡', desc: 'Lograste una racha de 15 aciertos.' },
  { id: 'campeon',      group: 'quiz', label: 'Campeón SuperPet', icon: '👑', desc: 'Superaste los 8000 puntos.' },

  // ── Venta ──
  { id: 'protocolo',    group: 'venta', label: 'Vendedor Estrella', icon: '⭐', desc: 'Cerraste una venta cumpliendo los 6 pasos del SDOMMA.' },
  { id: 'sin-perder',   group: 'venta', label: 'Cierre Impecable',  icon: '💎', desc: 'Cerraste una venta sin que el cliente perdiera interés.' },
  { id: 'objeciones',   group: 'venta', label: 'Rompe Objeciones',  icon: '🛡️', desc: 'Resolviste 3 objeciones en una misma atención.' },
  { id: 'afiliador',    group: 'venta', label: 'Afiliador',         icon: '📲', desc: 'Afiliaste al cliente correctamente por QR y WhatsApp.' },
  { id: 'cruzada',      group: 'venta', label: 'Rey de la Cruzada', icon: '🔁', desc: 'Sumaste 3 productos complementarios en una venta.' },
  { id: 'aprendizaje',  group: 'venta', label: 'Lección Aprendida', icon: '📘', desc: 'Perdiste un cliente y leíste tu acta de venta. Así se aprende.' },

  // ── Equipo ──
  { id: 'equipo-podio', group: 'equipo', label: 'Podio de Equipo',  icon: '🥇', desc: 'Tu equipo quedó en el podio.' },
  { id: 'velocidad',    group: 'equipo', label: 'Dedos Rápidos',    icon: '⏱️', desc: 'Ganaste una pregunta de la ronda de velocidad.' },
  { id: 'representante',group: 'equipo', label: 'El Elegido',       icon: '🎯', desc: 'Respondiste como representante de tu equipo.' },
];

export interface Profile {
  name: string;
  avatar: string;
  tienda: string;
  /** XP ganado jugando solo */
  xp: number;
  /** XP que aportó su equipo */
  teamXp: number;
  badges: string[];
  brandsMastered: string[];
  bestCombo: number;
  plays: number;
  objectionsSolved: number;
}

const KEY = 'sp_reto_marcas_v2';
const KEY_RANK = 'sp_reto_ranking_v2';

const empty: Profile = {
  name: '', avatar: '🐶', tienda: '', xp: 0, teamXp: 0,
  badges: [], brandsMastered: [], bestCombo: 0, plays: 0, objectionsSolved: 0,
};

const read = (): Profile => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch { return empty; }
};
const write = (p: Profile) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* noop */ } };

export interface RankRow { name: string; avatar: string; tienda: string; xp: number; teamXp: number; at: number }

export const readRanking = (): RankRow[] => {
  try {
    const rows = JSON.parse(localStorage.getItem(KEY_RANK) || '[]') as RankRow[];
    return rows.map((r) => ({ ...r, teamXp: r.teamXp ?? 0 }));
  } catch { return []; }
};

export const pushRanking = (row: RankRow) => {
  try {
    const list = readRanking().filter((r) => r.name.toLowerCase() !== row.name.toLowerCase());
    list.push(row);
    list.sort((a, b) => (b.xp + b.teamXp) - (a.xp + a.teamXp));
    localStorage.setItem(KEY_RANK, JSON.stringify(list.slice(0, 40)));
  } catch { /* noop */ }
};

/** Puntaje total = individual + lo que aportó su equipo */
export const totalXp = (p: { xp: number; teamXp: number }) => p.xp + p.teamXp;

export const level = (xp: number) => Math.floor(xp / 800) + 1;
export const levelName = (lv: number) =>
  ['Aprendiz', 'Asesor Jr.', 'Asesor', 'Asesor Pro', 'Especialista', 'Experto de Marca', 'Entrenador', 'Leyenda SuperPet'][
    Math.min(lv - 1, 7)
  ];
export const xpInLevel = (xp: number) => xp % 800;

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(read);
  useEffect(() => { write(profile); }, [profile]);

  const addXp = useCallback((n: number) => setProfile((p) => ({ ...p, xp: p.xp + n })), []);
  const addTeamXp = useCallback((n: number) => setProfile((p) => ({ ...p, teamXp: p.teamXp + n })), []);

  const award = useCallback((id: string) => {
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

  const addObjections = useCallback((n: number) => {
    setProfile((p) => ({ ...p, objectionsSolved: p.objectionsSolved + n }));
  }, []);

  const countPlay = useCallback(() => setProfile((p) => ({ ...p, plays: p.plays + 1 })), []);
  const login = useCallback((name: string, avatar: string, tienda: string) => {
    setProfile((p) => ({ ...p, name, avatar, tienda }));
  }, []);
  const reset = useCallback(() => setProfile(empty), []);

  return { profile, setProfile, addXp, addTeamXp, award, masterBrand, setCombo, addObjections, countPlay, login, reset };
}

/** Cuántas fichas de cada especie domina */
export const masteryBySpecies = (mastered: string[]) => ({
  perro: BRANDS.filter((b) => b.species === 'perro' && mastered.includes(b.id)).length,
  gato: BRANDS.filter((b) => b.species === 'gato' && mastered.includes(b.id)).length,
  total: mastered.length,
});
