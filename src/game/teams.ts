import type { Emblem, RoomState, Team } from '../net/types';

/** Colores de equipo, todos validados con tinta blanca encima (npm run contrast) */
export const TEAM_COLORS = [
  { id: 'rojo',    color: '#C4241A', label: 'Rojo' },
  { id: 'azul',    color: '#1F6FAB', label: 'Azul' },
  { id: 'morado',  color: '#7A46A2', label: 'Morado' },
  { id: 'verde',   color: '#0C7539', label: 'Verde' },
  { id: 'naranja', color: '#A8461A', label: 'Naranja' },
  { id: 'magenta', color: '#A32390', label: 'Magenta' },
];

export const EMBLEM_SHAPES: Emblem['shape'][] = ['shield', 'circle', 'diamond', 'star'];

/** Símbolos para el escudo: mascotas y naturaleza */
export const EMBLEM_ICONS = [
  '🐶', '🐱', '🐺', '🦁', '🐯', '🦊',
  '🐻', '🐼', '🦅', '🐢', '🐬', '🦈',
  '🌟', '🔥', '⚡', '🌿', '🦴', '🐾',
];

export const defaultTeam = (i: number): Team => {
  const c = TEAM_COLORS[i % TEAM_COLORS.length];
  return {
    id: `t${i + 1}`,
    name: `Equipo ${c.label}`,
    emblem: { shape: EMBLEM_SHAPES[i % EMBLEM_SHAPES.length], color: c.color, icon: EMBLEM_ICONS[i % EMBLEM_ICONS.length] },
    leaders: {},
    votes: {},
    scores: {},
    match: null,
    pyramid: null,
    quiz: null,
  };
};

export const makeTeams = (n: number): Record<string, Team> =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`t${i + 1}`, defaultTeam(i)]));

export const teamMembers = (players: Record<string, { teamId: string | null; online: boolean }>, teamId: string) =>
  Object.values(players).filter((p) => p.teamId === teamId);

/**
 * Los equipos que de verdad juegan. Si Carlos abre la sala con 5 grupos y solo
 * se llenan 3, los vacíos no ocupan turno ni aparecen en el podio con 0 puntos.
 */
export const playingTeams = (state: RoomState): Team[] => {
  const all = Object.values(state.teams);
  const conGente = all.filter((t) => Object.values(state.players).some((p) => p.teamId === t.id));
  return conGente.length ? conGente : all;
};

export const teamTotal = (t: Team) =>
  (t.scores?.r1 ?? 0) + (t.scores?.r2 ?? 0) + (t.scores?.r3 ?? 0);
